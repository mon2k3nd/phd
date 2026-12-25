import { writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DEFAULT_SEASONAL_ICON_CONFIG,
  sanitizeSeasonalIconConfig,
  type SeasonalIconConfig,
} from "./fulook-seasonal-icon";
import { readStudioTextAsset } from "./studio-data";

const CONFIG_FILE_PATH = path.join(
  process.cwd(),
  "src",
  "data",
  "fulook-seasonal-icon.json",
);
const KV_KEY = "fulook:seasonal_icon_config:v1";

interface CloudflareKvNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

const CLOUDFLARE_CONTEXT_SYMBOL = Symbol.for("__cloudflare-context__");

let memoryConfigCache: SeasonalIconConfig | null = null;

function getCloudflareKvBinding(): CloudflareKvNamespace | null {
  const ctx = (
    globalThis as Record<symbol, { env?: Record<string, unknown> } | undefined>
  )[CLOUDFLARE_CONTEXT_SYMBOL];
  const candidate = ctx?.env?.SEASONAL_ICON_KV as
    | Partial<CloudflareKvNamespace>
    | undefined;
  if (
    candidate &&
    typeof candidate.get === "function" &&
    typeof candidate.put === "function"
  ) {
    return candidate as CloudflareKvNamespace;
  }
  return null;
}

function getKvRestCredentials(): { url: string; token: string } | null {
  const url = (
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    ""
  ).trim();
  const token = (
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    ""
  ).trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

export async function loadSeasonalIconConfig(): Promise<{
  config: SeasonalIconConfig;
  storageBackend: "kv" | "file" | "memory";
}> {
  const cfKv = getCloudflareKvBinding();
  if (cfKv) {
    try {
      const raw = await cfKv.get(KV_KEY);
      if (raw) {
        const parsed = sanitizeSeasonalIconConfig(JSON.parse(raw));
        memoryConfigCache = parsed;
        return { config: parsed, storageBackend: "kv" };
      }
    } catch {
      // Fall through to REST KV or bundled JSON
    }
  }

  const kv = getKvRestCredentials();
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const payload = (await res.json()) as { result?: string | null };
        if (payload.result) {
          const parsed = sanitizeSeasonalIconConfig(JSON.parse(payload.result));
          memoryConfigCache = parsed;
          return { config: parsed, storageBackend: "kv" };
        }
      }
    } catch {
      // Fall through to bundled JSON file
    }
  }

  if (memoryConfigCache) {
    return {
      config: memoryConfigCache,
      storageBackend: process.env.VERCEL ? "memory" : "file",
    };
  }

  try {
    const raw = await readStudioTextAsset("fulook-seasonal-icon.json");
    const parsed = sanitizeSeasonalIconConfig(JSON.parse(raw));
    memoryConfigCache = parsed;
    return { config: parsed, storageBackend: "file" };
  } catch {
    return { config: DEFAULT_SEASONAL_ICON_CONFIG, storageBackend: "memory" };
  }
}

export async function saveSeasonalIconConfig(
  incoming: unknown,
): Promise<{
  config: SeasonalIconConfig;
  persisted: boolean;
  storageBackend: "kv" | "file" | "memory";
  warning?: string;
}> {
  const sanitized: SeasonalIconConfig = {
    ...sanitizeSeasonalIconConfig(incoming),
    updatedAt: new Date().toISOString(),
  };
  memoryConfigCache = sanitized;

  const cfKv = getCloudflareKvBinding();
  if (cfKv) {
    try {
      await cfKv.put(KV_KEY, JSON.stringify(sanitized));
      return { config: sanitized, persisted: true, storageBackend: "kv" };
    } catch {
      // Fall through to REST KV or local file
    }
  }

  const kv = getKvRestCredentials();
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${kv.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(JSON.stringify(sanitized)),
      });
      if (res.ok) {
        return { config: sanitized, persisted: true, storageBackend: "kv" };
      }
    } catch {
      // Fall through to local file
    }
  }

  try {
    await writeFile(
      CONFIG_FILE_PATH,
      `${JSON.stringify(sanitized, null, 2)}\n`,
      "utf8",
    );
    return { config: sanitized, persisted: true, storageBackend: "file" };
  } catch {
    return {
      config: sanitized,
      persisted: false,
      storageBackend: "memory",
      warning:
        "Filesystem trên môi trường serverless là read-only: cấu hình đang giữ tạm trên RAM. Hãy gắn Cloudflare KV binding `SEASONAL_ICON_KV` (hoặc Upstash Redis `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`) để lưu bền vững.",
    };
  }
}
