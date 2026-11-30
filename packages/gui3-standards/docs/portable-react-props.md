# Portable view props and commands

GUI3 applies the project's RSX-shaped React grammar to portable feature views. The controller owns domain state. The surface adapter owns host APIs, imperative measurements and root lifetime. A view receives a snapshot and emits a typed command. This keeps a row reusable across standalone, editor and sidebar hosts. [Project React standard v1.0](https://docs.google.com/document/d/1Q1isHmvnO0DWUsIUczr6DSvU8DF23mhtl_Kv3SX9P5o/edit)

| Rule | Review the caller and the view |
| --- | --- |
| R1 · Entity identity | Intern hot row, icon or state handles as numeric IDs. Preserve stable external identifiers at the model boundary. |
| R2 · Data | Declare flat readonly props. A view receives the fields it renders. |
| R3 · Events | Publish one discriminated command union through a typed `onCommand` port. Its payload identifies the acted-on entity. |
| R4 · Props | Name passed properties explicitly. |
| R5 · Elements | Use static host or component tags. |
| R6 · Conditions | Compare explicitly. Use nullish handling when zero and empty are valid. |
| R7 · Collections | Derive the order in the controller and render the resulting slice using stable entity keys. |
| R8 · Style | Compose static classes with N03 roles. Use CSS custom properties for measured dynamic geometry. |
| R9 · Local state | Keep only ephemeral interaction state in the region that owns it. Derive display from the current snapshot. |
| R10 · Slots | Supply named element slots or children when the parent places a child. Keep placement out of the child source. |

A register list can invoke inspection with the following interface. This example uses an existing GUI3 button supplied by the consuming primitive package. Accessible labels belong to the actionable element.

```tsx
type RowCommand = { readonly type: 'inspectRow'; readonly rowId: number };

interface InspectRowProps {
  readonly rowId: number;
  readonly label: string;
  readonly onCommand: (command: RowCommand) => void;
}

function InspectRow({ rowId, label, onCommand }: InspectRowProps) {
  return (
    <Button
      aria-label={`Inspect ${label}`}
      onClick={() => onCommand({ type: 'inspectRow', rowId })}
    >
      Inspect
    </Button>
  );
}
```

The example describes the boundary. The consuming project should use its installed primitive’s actual prop and event names. Keep drag state, focus restoration and popover measurement inside the applicable surface or primitive. A selection change should update every projection of a row from one controller. A separate split or pinned inspector may deliberately preserve its own selection.
