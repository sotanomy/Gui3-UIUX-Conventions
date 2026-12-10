// Bidirectional assignability covers every runtime export's TypeScript signature.
declare const shipped: typeof import('@gui3/forms');
declare const built: typeof import('./.work/source/dist/index.js');
const shippedSatisfiesSource: typeof built = shipped;
const sourceSatisfiesShipped: typeof shipped = built;
void shippedSatisfiesSource;
void sourceSatisfiesShipped;

import type * as Shipped from '@gui3/forms';
import type * as Source from './.work/source/dist/index.js';

// Include type-only data models and commands in both directions as well.
type ShippedModels = [
  Shipped.ArrayFieldCommand,
  Shipped.ArrayFieldCommand<number>,
  Shipped.ArrayFieldItem,
  Shipped.ArrayFieldItem<number>,
  Shipped.ArrayFieldProps,
  Shipped.ArrayFieldProps<number>,
  Shipped.ArrayItemRenderContext,
  Shipped.ArrayItemRenderContext<number>,
  Shipped.FieldValidationIssue,
  Shipped.FocusFieldCommand,
  Shipped.Gui3JsonSchema,
  Shipped.HexAddressConstraints,
  Shipped.HexAddressFieldProps,
  Shipped.HexFieldCommand,
  Shipped.HexValidationResult,
  Shipped.InspectorRowProps,
  Shipped.InspectorSectionSpec,
  Shipped.JsonSchemaPrimitiveType,
  Shipped.NumericConstraints,
  Shipped.NumericFieldCommand,
  Shipped.NumericFieldProps,
  Shipped.NumericValidationResult,
  Shipped.PropertyInspectorCommand,
  Shipped.PropertyInspectorProps,
  Shipped.SchemaFormCommand,
  Shipped.SchemaFormProps,
  Shipped.SchemaValidationContext,
  Shipped.ValidationSummaryProps,
];
type SourceModels = [
  Source.ArrayFieldCommand,
  Source.ArrayFieldCommand<number>,
  Source.ArrayFieldItem,
  Source.ArrayFieldItem<number>,
  Source.ArrayFieldProps,
  Source.ArrayFieldProps<number>,
  Source.ArrayItemRenderContext,
  Source.ArrayItemRenderContext<number>,
  Source.FieldValidationIssue,
  Source.FocusFieldCommand,
  Source.Gui3JsonSchema,
  Source.HexAddressConstraints,
  Source.HexAddressFieldProps,
  Source.HexFieldCommand,
  Source.HexValidationResult,
  Source.InspectorRowProps,
  Source.InspectorSectionSpec,
  Source.JsonSchemaPrimitiveType,
  Source.NumericConstraints,
  Source.NumericFieldCommand,
  Source.NumericFieldProps,
  Source.NumericValidationResult,
  Source.PropertyInspectorCommand,
  Source.PropertyInspectorProps,
  Source.SchemaFormCommand,
  Source.SchemaFormProps,
  Source.SchemaValidationContext,
  Source.ValidationSummaryProps,
];
declare const fromRelease: ShippedModels;
declare const fromCompiler: SourceModels;
const sourceModels: SourceModels = fromRelease;
const releaseModels: ShippedModels = fromCompiler;
void sourceModels;
void releaseModels;
