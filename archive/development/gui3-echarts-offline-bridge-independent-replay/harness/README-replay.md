# Executor 03 · Iteration 0004 · replay kit (N11 SVG bridge decision)

Requires Node >= 22, Playwright 1.63 Chromium (158.0.8127.36), Firefox 155.0 unpacked at ../tools/firefox, puppeteer-core 24.43.1.
Inputs: the slot 02 review kit `gui3-echarts-offline-bridge-5.6.1-review-kit.zip` (SHA-256 1f8b68b2…4ef7) and staged HTML files.

1. Clean consumers: in an unpacked copy of the review kit, run `npm ci --offline --strict-peer-deps --cache <empty dir>` in
   consumer-baseline-5.6.0, consumer-candidate and host-consumer-5.6.1; `node build.mjs <out>` in consumer-candidate and host-consumer-5.6.1
   reproduces the staged fixture (044d3c07…) and host (fff42cf3…).
2. Independent consumer: `indep-consumer/c-5.6.0` and `c-5.6.1` package.json point at the kit `packages/` (edit the absolute path), then
   `npm install --offline --strict-peer-deps`, `node build.mjs ../indep-<v>.html ../src/main.tsx` (and `../src2/extra.tsx`).
3. Browser replays (all offline):
   - `node indep-replay.mjs indep-<v>.html <label> '<configs json>'`
   - `node canvas-color-probe.mjs indep-<v>.html '<expected coords json>'`
   - `node host-chart-replay.mjs <host.html> '{"0":[...],"1":[...]}' 1280x800,320x700 'GitHub Light Default,One Dark Pro,High Contrast Light,High Contrast Dark'`
   - Host probes: `sed 's/samples:\[0,2,4,null,3,1\]/samples:[0,2,4,null,3,null]/'` (and `[0,null,4,null,3,1]`) on the host HTML.
Painted rule: a valid sample counts only if it lies on a stroked sub-path with >= 2 distinct points, a capped zero-length segment,
or under a visible mark (>= 4 px, stroked or filled) at the coordinates computed from rendered tick labels. A bare move-to never counts.
