import { IconButton, CloseButton } from "@gui3/primitives";
import { Toolbar } from "@gui3/containers";
const icon = <IconButton onCommand={() => {}} aria-label="Inspect" icon="inspect" />;
const close = <CloseButton onCommand={() => {}} aria-label="Close preview" />;
// @ts-expect-error Icon-only buttons require an accessible name.
const missingIconLabel = <IconButton onCommand={() => {}} icon="inspect" />;
// @ts-expect-error Close controls require a contextual name.
const missingCloseLabel = <CloseButton onCommand={() => {}} />;
// @ts-expect-error Descriptive Toolbar.label is required.
const missingToolbarLabel = <Toolbar actions={[]} onCommand={() => {}} />;
void [icon,close,missingIconLabel,missingCloseLabel,missingToolbarLabel];
