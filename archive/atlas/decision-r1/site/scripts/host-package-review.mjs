import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function publishPackageReview(root, writeHostedDemo) {
  const routes = {
    n07: 'n07-container-atlas.html',
    n08: 'n08-tree-atlas.html',
    n09: 'n09-forms-atlas.html',
    n10: 'n10-table-atlas.html',
    n11: 'n11-charts-atlas.html',
    'n10-n11': 'n10-n11-chart-detail.html',
    'n08-n09': 'n08-n09-handoff.html',
    'n08-n09-review': 'n08-n09-summary-review.html',
    'n07-review': 'n07-keyboard-review.html',
    n13: 'n13-conformance-atlas.html',
    'n11-0.1.0': 'n11-charts-atlas-0.1.0.html',
    'n10-alpha.2-n11-0.1.0': 'n10-n11-chart-detail-0.1.0.html',
  };
  const source = readFileSync(join(root, 'assets/package-decision-atlas.html'), 'utf8');
  const found = new Set();
  // The portable file embeds its demos. On Sites, give each demo a real URL
  // and an external runtime so script transforms cannot alter its popup markup.
  const chooser = source.replace(
    /<script type="application\/octet-stream" id="embedded-([^"]+)">([^<]+)<\/script>/g,
    (_, id, payload) => {
      if (!Object.hasOwn(routes, id) || found.has(id)) throw Error('Unexpected embedded demo ' + id);
      found.add(id);
      const demo = Buffer.from(payload, 'base64');
      if (id === 'n07') {
        if (!demo.equals(readFileSync(join(root, 'assets', routes[id])))) {
          throw Error('Decision Atlas references a different N07 release');
        }
      } else {
        writeHostedDemo(routes[id].slice(0, -5), demo.toString('utf8'));
      }
      return '';
    }
  );
  if (found.size !== Object.keys(routes).length) throw Error('Missing embedded decision demo');
  const routeOrStartChooser = (runtime) => `
    const reviewPages = ${JSON.stringify(routes)};
    const args = new URLSearchParams(location.search);
    const demo = args.get('atlas');
    if (Object.hasOwn(reviewPages, demo)) {
      const destination = new URL(reviewPages[demo], location.href);
      args.delete('atlas');
      destination.search = args.toString();
      destination.hash = location.hash;
      location.replace(destination.href);
    } else {
      ${runtime}
    }`;
  writeHostedDemo('package-decision-atlas', chooser, routeOrStartChooser);
}
