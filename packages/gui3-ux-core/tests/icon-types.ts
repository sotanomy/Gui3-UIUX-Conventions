import { Icon, createIconAdapter, toThemeIcon, isIconName } from '../src/Icon.js';
import { CommercialIcon } from '../src/commercial-icons.js';

Icon({ name: 'inspect', size: 'compact' });
CommercialIcon({ name: 'register-database', size: 24, label: 'Register database' });
const LocalIcon = createIconAdapter({ search: 'M0 0', marvell: 'M0 0' });
LocalIcon({ name: 'marvell' });
// @ts-expect-error The default entry includes the eight command glyphs.
Icon({ name: 'register-database' });
// @ts-expect-error Internal artwork must come from the host.
CommercialIcon({ name: 'marvell' });
// @ts-expect-error A bound adapter accepts exactly its own keys.
LocalIcon({ name: 'copy' });
// @ts-expect-error Slugs must be in the pinned atlas.
createIconAdapter({ typoo: 'M0 0' });
// @ts-expect-error Unsupported unregistered size.
Icon({ name: 'inspect', size: 15 });
const hostIcon = toThemeIcon('copy', id => ({ id, source: 'host' }));
const expectedId: 'copy' = hostIcon.id;
const externalId: unknown = 'copy';
if (isIconName(externalId)) toThemeIcon(externalId);
void expectedId;
