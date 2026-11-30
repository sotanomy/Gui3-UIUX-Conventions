# GUI3 Forms 0.1.0-alpha.2 (`@gui3/forms`)

Node `N09` (`@gui3/forms`) provides dense two-column property inspectors (`280px` `--gui3-inspector-width` baseline), tabular numeric and monospace hexadecimal register fields that retain invalid drafts without mutating committed values, `aria-live="polite"` validation summaries with one-step focus jumps, dynamic array editors, and declarative JSON-Schema forms built on `@gui3/ux-core` (`0.1.0`), `@gui3/primitives` (`0.1.0-alpha.2`), and `@gui3/containers` (`0.1.0-alpha.3`).

## Install and use

Install the Latest-Standard foundation and Wave 2/3 tarballs together in a React 18 or 19 host:

```sh
npm install ./gui3-tokens-0.4.0.tgz ./gui3-ux-core-0.1.0.tgz ./gui3-primitives-0.1.0-alpha.2.tgz ./gui3-containers-0.1.0-alpha.3.tgz ./gui3-forms-0.1.0-alpha.2.tgz react@19 react-dom@19
```

```tsx
import {useState} from 'react';
import {SchemaForm, type Gui3JsonSchema} from '@gui3/forms';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import '@gui3/forms/styles.css';

const registerSchema: Gui3JsonSchema = {
  type: 'object',
  title: 'Lane RX0 Equalizer',
  required: ['baseAddress', 'thresholdMv'],
  properties: {
    baseAddress: {
      type: 'string',
      format: 'hex-address',
      title: 'CSR Register Base Address Offset',
      bitWidth: 32,
      alignBytes: 4
    },
    thresholdMv: {
      type: 'integer',
      title: 'Slicer Decision Threshold Voltage',
      minimum: 16,
      maximum: 4096,
      multipleOf: 16,
      unit: 'mV'
    }
  }
};

export function LaneInspector() {
  const [committed, setCommitted] = useState<Readonly<Record<string, unknown>>>({
    baseAddress: '0x4000_0010',
    thresholdMv: 128
  });

  return (
    <section className="gui3-root" data-gui3-theme="dark" data-gui3-density="compact">
      <SchemaForm
        subjectId="LANE-RX0"
        subjectBadge="RX0"
        schema={registerSchema}
        value={committed}
        onCommand={cmd => {
          if (cmd.type === 'changeValue') setCommitted(cmd.value);
        }}
      />
    </section>
  );
}
```

## Public exports and normative contracts

| Export | Normative Coverage | Summary |
| --- | --- | --- |
| `PropertyInspector` | `FRM-REQ-001`, `FRM-REQ-003` | `280px` (`--gui3-inspector-width`) or fluid 2-column form frame composing N07 `CollapsibleSection` and `ValidationSummary`. |
| `InspectorRow` | `FRM-REQ-001`, `FRM-REQ-003` | Bounded label column with clean ellipsis truncation, hover + keyboard focus full-label tooltip portal (`0px` layout shift), unit suffix, action slot, and `aria-describedby` error wiring. |
| `NumericField` | `FRM-REQ-002` | `tabular-nums` numeric draft input (`min`, `max`, `step`, `integer`) that validates at trust boundaries, retains invalid drafts for editing, preserves committed values, and reverts draft on `Escape`. |
| `HexAddressField` | `FRM-REQ-002` | `--gui3-font-mono` + `tabular-nums` hexadecimal register input (`8`/`16`/`32`/`64`-bit width, byte alignment, nibble grouping). |
| `ValidationSummary` | `FRM-REQ-003` | `aria-live="polite"` aggregated error banner where activating any issue focuses and selects its target control in `ownerDocument`. |
| `ArrayField` | Wave 3 Dynamic Arrays | Ordered multi-item editor with stable IDs, `minItems`/`maxItems` bounds, reorder/remove commands, and deterministic focus recovery on deletion. |
| `SchemaForm` | `FRM-REQ-004` | Progressive JSON Schema draft renderer (`string`, `number`, `integer`, `boolean`, `enum`, `array`, `object`) with zero heavy expression runtime. |

## Build and check

```sh
npm install --no-save ../gui3-tokens-0.4.0.tgz ../gui3-lint-0.1.0.tgz ../gui3-ux-core-0.1.0.tgz ../gui3-primitives-0.1.0-alpha.2.tgz ../gui3-containers-0.1.0-alpha.3.tgz react@19 react-dom@19
npm run check
npm pack
```

## M5 status

`@gui3/forms@0.1.0-alpha.2` is a developer candidate built strictly against Latest-Standard (`@gui3/standards@0.4.1`, `@gui3/tokens@0.4.0`, `@gui3/lint@0.1.0`, `@gui3/ux-core@0.1.0`, `@gui3/primitives@0.1.0-alpha.2`, and `@gui3/containers@0.1.0-alpha.3`). Integrated `N08` Tree + `N09` Forms `M5` harness runs in `@gui3/qa` (`N13`) and native Code-OSS Electron primary/AuxiliaryWindow certification (`N15`/`N16`) remain open for Gate `M5` sign-off.

## Alpha.2 keyboard correction

Activating a validation-summary issue opens its owning collapsed inspector section and moves focus to the invalid control in the form’s owner document. The callback retains the field and entity identity, including numeric ID 0.
