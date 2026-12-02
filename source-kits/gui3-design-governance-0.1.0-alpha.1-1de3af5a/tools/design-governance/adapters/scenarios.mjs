import { pathToFileURL } from 'node:url';
import { join, posix } from 'node:path';
import { ajv, json, local, validate } from '../scripts/shared.mjs';

export async function scenarios() {
  const data = await json(local('policy/scenarios.json'));
  validate(
    ajv.compile(await json(local('policy/scenarios.schema.json'))),
    data,
  );
  const locked = new Set(
    (await json(local('assets/release.lock.json'))).inputs.map((i) => i.path),
  );
  const facts = new Set(),
    ids = new Set();
  for (const story of data.scenarios) {
    if (
      !locked.has(story.asset) ||
      posix.normalize(story.asset) !== story.asset ||
      ids.has(story.id)
    )
      throw new Error('Unknown, duplicate or unpinned scenario: ' + story.id);
    ids.add(story.id);
    for (const step of story.steps)
      if (step.fact) {
        if (facts.has(step.fact))
          throw new Error('Duplicate observed fact: ' + step.fact);
        facts.add(step.fact);
      }
  }
  return data.scenarios;
}
export async function play(page, dir) {
  const facts = {};
  for (const story of await scenarios()) {
    await page.goto(pathToFileURL(local(story.asset)).href);
    for (const step of story.steps) {
      if (step.op === 'key') {
        await page.keyboard.press(step.key);
        continue;
      }
      const t = step.target,
        locator = t.text
          ? page.getByText(t.text, { exact: true })
          : page.getByRole(t.role, t.name ? { name: t.name, exact: true } : {});
      switch (step.op) {
        case 'select':
          await locator.selectOption(step.value);
          break;
        case 'click':
          await locator.click();
          break;
        case 'focus':
          await locator.focus();
          break;
        case 'press':
          await locator.press(step.key);
          break;
        case 'wait':
          await locator.waitFor({ state: step.state });
          break;
        case 'checkAttribute':
          facts[step.fact] =
            (await locator.getAttribute(step.attribute)) === step.value;
          break;
        case 'checkFocus':
          facts[step.fact] = await locator.evaluate(
            (el) =>
              document.activeElement === el &&
              el.getBoundingClientRect().width > 0,
          );
          break;
        case 'checkVisible':
          facts[step.fact] = await locator.isVisible();
          break;
        default:
          throw new Error('Unknown action: ' + step.op);
      }
    }
    await page.screenshot({
      path: join(dir, story.id + '.png'),
      animations: 'disabled',
    });
  }
  return facts;
}
