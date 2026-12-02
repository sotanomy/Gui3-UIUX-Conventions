import {launch, freshContext} from './lib.mjs';
const {browser} = await launch(process.argv[2]);
const {page} = await freshContext(browser);
await page.setContent('<button>a</button><button>b</button><button>c</button>');
const d = () => page.evaluate(() => document.activeElement.textContent || document.activeElement.tagName);
const s = []; for (let i = 0; i < 5; i++) { await page.keyboard.press('Tab'); s.push(await d()); }
await page.evaluate(() => document.activeElement.blur()); await page.keyboard.press('Tab'); s.push('blur+tab:' + await d());
console.log(process.argv[2], s.join(' ')); await browser.close();
