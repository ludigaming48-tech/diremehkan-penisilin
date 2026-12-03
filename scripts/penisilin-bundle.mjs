// Build the Remotion webpack bundle ONCE to a stable path, for reuse across stills runs.
// Usage: node scripts/penisilin-bundle.mjs
// Prints the serveUrl (bundle dir) + its size. The stills script reuses it via REUSE_BUNDLE=<dir>.
// Why: each `bundle()` call writes ~49 MB and EDQUOT kills runs mid-bundle when the shared
// btrfs qgroup is full. The bundle lives on /tmp (512 MB tmpfs, NO qgroup) so builds do not
// touch the quota at all; reuse means a crash costs only the current still, not a re-bundle.
// NOTE: devtool must stay ENABLED (sourcemaps): Remotion's prepareServer reads <chunk>.js.map
// (e.g. EffectComposer.js.map, referenced from postprocessing) and throws ENOENT without them.
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";

if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
// outDir defaults to /tmp (512 MB tmpfs, NO btrfs qgroup): the home qgroup is full and
// kills bundle writes mid-build. /tmp is wiped on runtime restart — rebuild then (cheap).
const outDir = path.resolve(process.env.BUNDLE_OUT_DIR || "/tmp/penisilin-bundle-reuse");
const serveUrl = await bundle({
  entryPoint: path.resolve(process.env.BRIDGE_ENTRY || "src/index.ts"),
  publicDir: path.resolve("public"),
  outDir,
  symlinkPublicDir: true,
});
const size = fs.readdirSync(outDir).reduce((acc, f) => {
  try { return acc + fs.statSync(path.join(outDir, f)).size; } catch { return acc; }
}, 0);
console.log(`BUNDLE_OK serveUrl=${serveUrl} sizeMB=${(size / 1048576).toFixed(1)}`);
