# Control states for an engineering workbench

A selected draft and the configuration currently in use can differ. The operator must be able to inspect or edit a draft without silently changing the active channel. Focus belongs to the input device and moves independently of both. The portable **Studio controls → Control states** view starts with Channel A and 128 samples applied. It implements these distinctions with two channel buttons, a numeric sample count, an Apply command and a readout of the applied capture.

## Control and message matrix

| State | Owner and behavior | Visible and programmatic cues | Acceptance |
| --- | --- | --- | --- |
| Keyboard focus | The current keyboard target owns focus. Tab moves between controls. Activating a button uses Enter or Space. | A `:focus-visible` outline uses `--gui3-focus-ring` and `--gui3-focus-width`. Keep the outline visible on selected controls. | Move focus from A to B. Only focus changes. The draft, applied configuration and status remain intact. |
| Selected | The draft model holds one selected channel. Selecting another channel changes only the draft. | The sample uses named native buttons and exactly one `aria-pressed="true"`. A **Selected** cue accompanies the `selection-bg` / `selection-fg` pair. For a real grid, listbox or tablist use its own selection semantics. | From the focused channel, press Enter. The draft cue moves, while the applied readout and Current marker keep their previous values. |
| Current | The applied model records the channel and sample count committed to the fixture. | Show **Current** beside the active channel, expose `aria-current="true"` on that item and display the applied values in text. Selected and Current may appear together. | A valid Apply updates both applied values once. Moving focus, changing a draft or changing profile leaves them intact. |
| Disabled | Disable Apply for an invalid draft or a draft identical to the applied configuration. | Use the native `disabled` attribute and `--gui3-disabled-fg`. Place the reason or validation message where a keyboard user can read it without focusing a disabled button. | A disabled command cannot change the readout by pointer or keyboard. Correcting the draft re-enables it if a change is pending. |
| Information | Explain a neutral or pending condition. | Decorative `info` glyph, the word **Information**, and a message naming the condition. `--gui3-info-fg` supplies the semantic foreground. | A valid edit can explain that the change is pending. The label is still meaningful with color removed. |
| Success | Confirm completed work. | `pass` + **Success** + the completed action or result, using `--gui3-success-fg`. | Applying a normal valid capture updates the applied readout and reports completion after the commit. |
| Warning | Describe a valid choice with an operational limitation. | `warning` + **Warning** + the limitation, using `--gui3-warning-fg`. | A valid count from 1 through 63 shows the short-capture warning and can still be applied. A 64-sample capture is outside the warning range. A warning may persist if its condition remains true after a commit. |
| Error | Mark a draft the command cannot use. | `error` + **Error** + a correction, using `--gui3-error-fg`. Associate the error with the input and communicate its invalid state. | Enter 2048 samples. Apply is disabled and the applied capture is preserved. Restore a valid integer and the error clears. |

Severity is a property of the message. Focus, disabled and selected are properties of controls. Several may be present while one capture is being edited. Use one persistent polite status region to announce meaningful updates without moving focus. Routine form feedback does not need an interrupting alert. Give the visible text the accessible meaning and hide its decorative glyph with `aria-hidden`. Preserve the non-color cues in forced colors. [WAI keyboard interface guidance](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/) · [ARIA current](https://www.w3.org/TR/wai-aria-1.2/#aria-current) · [WCAG use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) · [WCAG status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)

## A reproducible control review

1. Open **Control states** and read the applied channel and sample count. Move keyboard focus to the other channel. Confirm the outline moves while both application values remain unchanged.
2. Activate the other channel, enter **32**, and inspect the short-capture warning. Switch theme or density. The draft, warning and applied readout must survive.
3. Enter **2048**, then try to apply. Confirm a labeled error, an invalid input and an unavailable command. Remove the value and try a fraction as well. Valid sample counts are integers from 1 through 1024.
4. Enter **128** and apply. Check the success message, current channel and applied sample count. The command becomes unavailable until the draft changes.
5. Repeat with keyboard only and forced colors. Check that the focused control can be identified independently, all four severity labels can be read, and the operation can be completed without relying on hue or hover.

These values are fixture inputs for checking UI behavior. A hardware-backed capture must declare its own validated limits, distinguish requested, pending and acknowledged values, and update the applied readout at the actual acknowledgment boundary. The reference contains no device connection.

## Consumer API

Read the `interactionStates` section of `@gui3/standards/workbench.json` for token names, canonical atlas glyphs and the example’s native attributes. Add the state roles through `@gui3/tokens/tokens.css`. Scope the current and selected resource IDs to the relevant workbench editor so changes in a second split cannot overwrite them.
