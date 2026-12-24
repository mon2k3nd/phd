import { readFile } from "node:fs/promises";
import path from "node:path";

interface CloudflareAssetsFetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

interface CloudflareContextLike {
  env?: {
    ASSETS?: CloudflareAssetsFetcher;
  };
}

const CLOUDFLARE_CONTEXT_SYMBOL = Symbol.for("__cloudflare-context__");

function getAssetsBinding(): CloudflareAssetsFetcher | null {
  const ctx = (globalThis as Record<symbol, CloudflareContextLike | undefined>)[
    CLOUDFLARE_CONTEXT_SYMBOL
  ];
  return ctx?.env?.ASSETS ?? null;
}

async function fetchCfAsset(relPath: string): Promise<Response | null> {
  const assets = getAssetsBinding();
  if (!assets) return null;
  const clean = relPath.replace(/^\/+/, "");
  const res = await assets.fetch(
    new Request(`https://assets.local/_cf_data/${clean}`),
  );
  if (!res.ok) {
    throw new Error(`Missing Cloudflare studio asset: _cf_data/${clean} (${res.status})`);
  }
  return res;
}

function localDataPath(...segments: string[]): string {
  return path.join(process.cwd(), "src", "data", ...segments);
}

export async function readStudioTextAsset(relPath: string): Promise<string> {
  const cfRes = await fetchCfAsset(relPath);
  if (cfRes) {
    return cfRes.text();
  }
  return readFile(localDataPath(...relPath.split("/")), "utf8");
}

export async function readStudioBinaryAsset(
  relPath: string,
): Promise<Uint8Array> {
  const cfRes = await fetchCfAsset(relPath);
  if (cfRes) {
    return new Uint8Array(await cfRes.arrayBuffer());
  }
  const buf = await readFile(localDataPath(...relPath.split("/")));
  return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
}

export async function readStudioJsonAsset<T>(relPath: string): Promise<T> {
  const text = await readStudioTextAsset(relPath);
  return JSON.parse(text) as T;
}

/* ── Type Studio Motion 90 (supports split chunks on Workers + single JSON on Node) ── */

interface MotionStudioDataset {
  names: string[];
  files: string[];
}

interface MotionMeta {
  total: number;
  names: string[];
}

interface MotionItem {
  name: string;
  file: string;
}

let cachedMotionDataset: MotionStudioDataset | null = null;

export async function readMotion90Slice(
  startRaw: number,
  countRaw: number,
): Promise<{ total: number; start: number; names: string[]; files: string[] }> {
  if (getAssetsBinding()) {
    const meta = await readStudioJsonAsset<MotionMeta>("motion-90/meta.json");
    const total = meta.total;
    const start = Number.isFinite(startRaw)
      ? Math.max(0, Math.min(total, Math.floor(startRaw)))
      : 0;
    const count = Number.isFinite(countRaw)
      ? Math.max(1, Math.min(total - start, Math.floor(countRaw)))
      : Math.max(0, total - start);

    const indices = Array.from({ length: count }, (_, idx) => start + idx);
    const items = await Promise.all(
      indices.map((i) => readStudioJsonAsset<MotionItem>(`motion-90/${i}.json`)),
    );
    return {
      total,
      start,
      names: items.map((item) => item.name),
      files: items.map((item) => item.file),
    };
  }

  if (!cachedMotionDataset) {
    cachedMotionDataset =
      await readStudioJsonAsset<MotionStudioDataset>("motion-studio-90.json");
  }
  const total = cachedMotionDataset.names.length;
  const start = Number.isFinite(startRaw)
    ? Math.max(0, Math.min(total, Math.floor(startRaw)))
    : 0;
  const count = Number.isFinite(countRaw)
    ? Math.max(1, Math.min(total - start, Math.floor(countRaw)))
    : Math.max(0, total - start);
  const end = start + count;
  return {
    total,
    start,
    names: cachedMotionDataset.names.slice(start, end),
    files: cachedMotionDataset.files.slice(start, end),
  };
}

/* ── Type Studio Design Guide 16 (supports split chunks on Workers + single JSON on Node) ── */

export interface DesignGuideMetaPayload {
  j: {
    source: string;
    d: string;
    P: string;
    D: string;
    H: string;
    L: [number, number][];
    R: [number, number][];
    curves: [number, number][][];
    [key: string]: unknown;
  };
  names: string[];
  pdf: string;
  kit: string;
  svg1: string;
  svg2: string;
  px: string[];
  gif: string[];
  links: [number, number, number, number, number][][];
  totalPages: number;
}

interface DesignGuideDataset extends Omit<DesignGuideMetaPayload, "totalPages"> {
  pages: string[];
}

let cachedDesignGuide: DesignGuideDataset | null = null;

export async function readDesignGuideMeta(): Promise<DesignGuideMetaPayload> {
  if (getAssetsBinding()) {
    return readStudioJsonAsset<DesignGuideMetaPayload>("design-guide/meta.json");
  }
  if (!cachedDesignGuide) {
    cachedDesignGuide =
      await readStudioJsonAsset<DesignGuideDataset>("design-guide.json");
  }
  return {
    j: cachedDesignGuide.j,
    names: cachedDesignGuide.names,
    pdf: cachedDesignGuide.pdf,
    kit: cachedDesignGuide.kit,
    svg1: cachedDesignGuide.svg1,
    svg2: cachedDesignGuide.svg2,
    px: cachedDesignGuide.px,
    gif: cachedDesignGuide.gif,
    links: cachedDesignGuide.links,
    totalPages: cachedDesignGuide.pages.length,
  };
}

export async function readDesignGuidePages(
  startRaw: number,
  countRaw: number,
): Promise<{ total: number; start: number; pages: string[] }> {
  if (getAssetsBinding()) {
    const meta = await readStudioJsonAsset<{ totalPages: number }>(
      "design-guide/meta.json",
    );
    const total = meta.totalPages;
    const start = Number.isFinite(startRaw)
      ? Math.max(0, Math.min(total, Math.floor(startRaw)))
      : 0;
    const count = Number.isFinite(countRaw)
      ? Math.max(1, Math.min(total - start, Math.floor(countRaw)))
      : Math.max(0, total - start);
    const indices = Array.from({ length: count }, (_, idx) => start + idx);
    const pages = await Promise.all(
      indices.map(async (i) => {
        const res = await readStudioJsonAsset<{ page: string }>(
          `design-guide/page-${i}.json`,
        );
        return res.page;
      }),
    );
    return { total, start, pages };
  }

  if (!cachedDesignGuide) {
    cachedDesignGuide =
      await readStudioJsonAsset<DesignGuideDataset>("design-guide.json");
  }
  const total = cachedDesignGuide.pages.length;
  const start = Number.isFinite(startRaw)
    ? Math.max(0, Math.min(total, Math.floor(startRaw)))
    : 0;
  const count = Number.isFinite(countRaw)
    ? Math.max(1, Math.min(total - start, Math.floor(countRaw)))
    : Math.max(0, total - start);
  return {
    total,
    start,
    pages: cachedDesignGuide.pages.slice(start, start + count),
  };
}

/* ── Fulook Studio Split SVG & Page Helpers ── */

export async function readFulookStudioSvg(index: number): Promise<string> {
  if (getAssetsBinding()) {
    const payload = await readStudioJsonAsset<{ svg: string }>(
      `fulook-studio/svgs/${index}.json`,
    );
    return payload.svg;
  }
  const parsed = await readStudioJsonAsset<{ svg: string[] }>(
    "fulook-studio/svgs.json",
  );
  return parsed.svg[index]!;
}

export async function readFulookStudioPage(index: number): Promise<string> {
  if (getAssetsBinding()) {
    const payload = await readStudioJsonAsset<{ img: string }>(
      `fulook-studio/pages/${index}.json`,
    );
    return payload.img;
  }
  const parsed = await readStudioJsonAsset<{ pages: string[] }>(
    "fulook-studio/pages.json",
  );
  return parsed.pages[index]!;
}

export async function readFulookStudioPages(
  start: number,
  count: number,
): Promise<string[]> {
  if (getAssetsBinding()) {
    const end = Math.min(20, start + count);
    const indices = Array.from({ length: Math.max(0, end - start) }, (_, i) => start + i);
    return Promise.all(indices.map((i) => readFulookStudioPage(i)));
  }
  const parsed = await readStudioJsonAsset<{ pages: string[] }>(
    "fulook-studio/pages.json",
  );
  return parsed.pages.slice(start, start + count);
}
