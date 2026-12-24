import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const srcData = path.join(root, "src", "data");
const outRoot = path.join(root, ".open-next", "assets", "_cf_data");

if (!fs.existsSync(path.join(root, ".open-next", "assets"))) {
  console.error("Missing .open-next/assets — run opennextjs-cloudflare build first.");
  process.exit(1);
}

fs.rmSync(outRoot, { recursive: true, force: true });
fs.mkdirSync(outRoot, { recursive: true });

function copyFileToCf(relPath) {
  const src = path.join(srcData, relPath);
  const dst = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

function writeJsonToCf(relPath, data) {
  const dst = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, JSON.stringify(data), "utf8");
}

// 1. Direct static copies for small/raw assets
copyFileToCf("fulook-seasonal-icon.json");
copyFileToCf("jotlook-studio/studio-shell.html");
copyFileToCf("fulook-studio/studio-shell.html");
copyFileToCf("fulook-studio/presets.json");
copyFileToCf("fulook-studio/fulook-kit.zip");
copyFileToCf("fulook-studio/Fulook-Brand-Guide.pdf");

// 2. Split Fulook SVGs (20 items -> ~260 KB each)
const svgsData = JSON.parse(
  fs.readFileSync(path.join(srcData, "fulook-studio", "svgs.json"), "utf8"),
);
svgsData.svg.forEach((svg, idx) => {
  writeJsonToCf(`fulook-studio/svgs/${idx}.json`, { index: idx, svg });
});

// 3. Split Fulook Guide Pages (20 items -> ~270 KB each)
const pagesData = JSON.parse(
  fs.readFileSync(path.join(srcData, "fulook-studio", "pages.json"), "utf8"),
);
pagesData.pages.forEach((img, idx) => {
  writeJsonToCf(`fulook-studio/pages/${idx}.json`, { index: idx, img });
});

// 4. Split Motion Studio 90 GIFs (meta.json + 90 items -> ~175 KB each)
const motionData = JSON.parse(
  fs.readFileSync(path.join(srcData, "motion-studio-90.json"), "utf8"),
);
writeJsonToCf("motion-90/meta.json", {
  total: motionData.names.length,
  names: motionData.names,
});
motionData.names.forEach((name, idx) => {
  writeJsonToCf(`motion-90/${idx}.json`, {
    name,
    file: motionData.files[idx],
  });
});

// 5. Split PHD Design Guide 16 (meta.json + 16 page files)
const guideData = JSON.parse(
  fs.readFileSync(path.join(srcData, "design-guide.json"), "utf8"),
);
const { pages: guidePages, ...guideMeta } = guideData;
writeJsonToCf("design-guide/meta.json", {
  ...guideMeta,
  totalPages: guidePages.length,
});
guidePages.forEach((page, idx) => {
  writeJsonToCf(`design-guide/page-${idx}.json`, { page });
});

console.log(
  `Prepared Cloudflare studio assets in ${outRoot}: ` +
    `${svgsData.svg.length} SVGs, ${pagesData.pages.length} Fulook pages, ` +
    `${motionData.names.length} Motion GIFs, ${guidePages.length} Design Guide pages.`,
);
