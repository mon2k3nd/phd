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

let memoryConfigCache: SeasonalIconConfig | null = null;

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
        "Filesystem trên Vercel là read-only: cấu hình đang giữ tạm trên RAM. Hãy gắn thêm Upstash Redis / Vercel KV (KV_REST_API_URL + KV_REST_API_TOKEN) để lưu bền vững trên production.",
    };
  }
}
