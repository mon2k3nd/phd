import fs from "node:fs/promises";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
const CONFIG_FILE = path.join(DATA_DIR, "site-config.runtime.json");
const LEADS_FILE = path.join(DATA_DIR, "leads.runtime.json");
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

export interface ClientLead {
  id: string;
  createdAt: string;
  source: "iphone-contact" | "hire-form";
  scope: string;
  stageTitle?: string;
  contactInfo?: string;
  message: string;
  status: "new" | "contacted" | "done";
}

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

async function atomicWriteJson(filePath: string, data: unknown): Promise<boolean> {
  const tmp = `${filePath}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`;
  try {
    await ensureDir(path.dirname(filePath));
    await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf-8");
    await fs.rename(tmp, filePath);
    return true;
  } catch {
    await fs.unlink(tmp).catch(() => {});
    return false;
  }
}

export async function readRuntimeSiteConfig(): Promise<Record<string, unknown> | null> {
  try {
    const raw = await fs.readFile(CONFIG_FILE, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

export async function writeRuntimeSiteConfig(
  payload: Record<string, unknown>,
): Promise<boolean> {
  return atomicWriteJson(CONFIG_FILE, payload);
}

export async function deleteRuntimeSiteConfig(): Promise<boolean> {
  try {
    await fs.unlink(CONFIG_FILE);
    return true;
  } catch {
    return true;
  }
}

export async function readLeads(): Promise<ClientLead[]> {
  try {
    const raw = await fs.readFile(LEADS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ClientLead[]) : [];
  } catch {
    return [];
  }
}

export async function writeLeads(leads: ClientLead[]): Promise<boolean> {
  return atomicWriteJson(LEADS_FILE, leads);
}

export async function saveUploadedFile(
  buffer: Buffer,
  filename: string,
): Promise<{ url: string; filePath: string }> {
  await ensureDir(UPLOADS_DIR);
  const safeName = path.basename(filename);
  const resolvedDir = path.resolve(UPLOADS_DIR);
  const filePath = path.join(resolvedDir, safeName);
  const resolvedFile = path.resolve(filePath);
  if (!resolvedFile.startsWith(resolvedDir + path.sep)) {
    throw new Error("Invalid upload path");
  }
  await fs.writeFile(resolvedFile, buffer);
  return { url: `/uploads/${safeName}`, filePath: resolvedFile };
}
