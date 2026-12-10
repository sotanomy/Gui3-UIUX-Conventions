import {chromium, firefox} from 'playwright';
for (const [n, t, o] of [['chromium', chromium, {}], ['chromium-full', chromium, {channel: 'chromium'}], ['firefox', firefox, {executablePath: process.env.FIREFOX_EXECUTABLE}]]) {
  try { const b = await t.launch(o); console.log(n, b.version()); await b.close(); } catch (e) { console.log(n, 'BLOCKED', e.message.split('\n')[0]); }
}
