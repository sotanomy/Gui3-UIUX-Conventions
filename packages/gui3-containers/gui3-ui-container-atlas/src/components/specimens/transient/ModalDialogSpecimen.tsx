import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import {
  makeInspect,
  hasState,
  SpecimenOwnerFrame,
  ClosedSurface,
  inspectOwner,
} from "./helpers";

export function ModalDialogSpecimen(props: RenderProps) {
  const { node, state, bind } = props;
  const inspect = makeInspect(props);
  if (hasState(state, "closed", "cancelled", "confirmed", "dismissed"))
    return <ClosedSurface {...props} kind="dialog" />;
  const photo = node.app === "photocraft";
  const surfer = node.app === "surfer";
  const input =
    node.details?.kind === "input-dialog" || /input/i.test(node.title);
  const color = /color|picker/i.test(node.title);
  const contour = /contour/i.test(node.title);
  const layer = /layer.style/i.test(node.title);
  const unsaved =
    /unsaved|confirm|save changes/i.test(node.title) ||
    hasState(state, "destructive");
  const child =
    photo &&
    (hasState(state, "child", "nested", "color-picker", "contour-open") ||
      color ||
      contour);
  const error = hasState(state, "error", "invalid", "failed");
  const checked = hasState(state, "checked", "remember", "preview-on");
  const focused = hasState(state, "focus", "keyboard", "backdrop");
  const codeDialog = node.app === "codeoss";
  const focusCheckbox = codeDialog && node.id === "codeoss.dialog-checkbox" && state === "keyboard-focus";
  const focusCancel = codeDialog && (state === "cancel-focused" || node.id === "codeoss.modal-dialog" && state === "action-focused");
  const focusPrimary = focused && !input && !focusCheckbox && !focusCancel && !(codeDialog && state === "backdrop-refocused");
  const split = codeDialog && node.id === "codeoss.dialog-actions";
  const closeDisabled = split && state === "close-disabled";
  const title = unsaved
    ? "Save changes before closing?"
    : node.title.replace(/window|modal/gi, "").trim();
  const message = surfer
    ? "The source waveform changed. Reload to show its latest contents."
    : photo
      ? layer
        ? "Adjust the selected layer style. Changes are previewed on the document."
        : color
          ? "Choose a color for the selected style property."
          : contour
            ? "Choose a contour profile."
            : "Review the document before closing."
      : input
        ? "Provide a name for the selected item."
        : "Review this action before continuing.";
  const body = (
    <div
      role={codeDialog ? "dialog" : undefined}
      className={`tx-modal ${photo ? "tx-photo-dialog" : ""} ${surfer ? "tx-modeless-window" : ""} ${focused && !input && (!codeDialog || state === "backdrop-refocused") ? "tx-focused" : ""} ${layer ? "tx-layer-style-dialog" : ""}`}
      {...inspect(
        /dialog region|contour editor dialog|color picker dialog|child color picker|dialog container|dialog surface|modal window|modal surface|dialog host/,
      )}
    >
      <div
        className="tx-modal-heading"
        {...inspect(/heading|title bar|header|title/)}
      >
        <span {...inspect(/type icon/)}>
          <Icon
            name={
              error
                ? "error"
                : unsaved
                  ? "warning"
                  : photo
                    ? "settings-gear"
                    : "info"
            }
          />
        </span>
        <strong>{title}</strong>
        {
          <button
            type="button"
            {...inspect(/close toolbar|close|dismiss/)}
            aria-disabled={closeDisabled || undefined}
            className={closeDisabled ? "tx-co-close-disabled" : ""}
            aria-label="Close dialog"
          >
            <Icon name="close" />
          </button>
        }
      </div>
      <div
        className="tx-modal-content"
        {...inspect(/detail.body|description|content|body/)}
      >
        <p
          {...inspect(
            /document identity.message|question heading|message.title/,
          )}
        >
          {message}
        </p>
        {!photo && !input && (
          <div
            className="tx-modal-detail"
            {...inspect(/detail|secondary text|explanation/)}
          >
            The current document and its selection stay available after the
            dialog closes.
          </div>
        )}
        {input && (
          <div
            className="tx-dialog-field-group"
            {...inspect(/input rows|input row/)}
          >
            <label {...inspect(/label|prompt/)}>Name</label>
            <div
              className={`tx-dialog-input ${focused || error ? "tx-focused" : ""} ${error ? "tx-dialog-input-error" : ""}`}
              {...inspect(/input field|text field|textbox|input/)}
            >
              {hasState(state, "password")
                ? "••••••••••••"
                : state === "empty" || state === "default" && node.id === "codeoss.dialog-input"
                  ? "Enter a name…"
                  : error
                    ? "name/with/slashes"
                    : "chip_x.analysis"}
              <span className="tx-input-caret" />
            </div>
            {error && (
              <div
                className="tx-validation-message"
                {...inspect(/validation|error/)}
              >
                <Icon name="error" />
                The name cannot contain a slash.
              </div>
            )}
          </div>
        )}
        {layer && (
          <div className="tx-layer-style-controls">
            <aside
              {...inspect(/effect.page selector|effect list|effect|navigation/)}
            >
              <span>Blending Options</span>
              <span className="tx-layer-effect-selected">
                <Icon name="check" />
                Drop Shadow
              </span>
              <span>Inner Glow</span>
            </aside>
            <div
              {...inspect(
                /parameter fields|style controls|control group|settings|content/,
              )}
            >
              <label>
                Blend mode{" "}
                <b>
                  Multiply <Icon name="chevron-down" />
                </b>
              </label>
              <label>
                Opacity{" "}
                <span className="tx-mini-slider">
                  <i />
                </span>
                <b>{hasState(state, "preview") ? "68 %" : "45 %"}</b>
              </label>
              <label>
                Color{" "}
                <span
                  className={`tx-color-chip ${hasState(state, "preview") ? "tx-color-preview-edited" : ""}`}
                  {...inspect(/color swatch|color control|swatch/)}
                />
              </label>
            </div>
          </div>
        )}
        {color && (
          <div
            className="tx-color-picker-controls"
            {...inspect(
              /color field.strip|color area|color field|picker body|color editor|color/,
            )}
          >
            <div className="tx-color-gradient" {...inspectOwner(props, "photocraft.layer-style-color-picker", /color field.strip/)}>
              <i />
            </div>
            <div className="tx-hue-strip" {...inspect(/hue/)}>
              <i />
            </div>
            <div
              className="tx-color-values"
              {...inspect(
                /color model fields|hsb.rgb.lab.cmyk|rgb|value|channel|hex/,
              )}
            >
              <span>
                R <b>46</b>
              </span>
              <span>
                G <b>118</b>
              </span>
              <span>
                B <b>189</b>
              </span>
              <code>{hasState(state, "preview") ? "#6E58AF" : "#2E76BD"}</code>
            </div>
          </div>
        )}
        {color && (
          <>
            <div
              className="tx-color-preview-row"
              {...inspect(
                /new.current swatches|current.new swatches|preview swatch/,
              )}
            >
              <span>
                Current <i />
              </span>
              <span>
                New{" "}
                <i
                  className={
                    hasState(state, "preview") ? "tx-color-preview-edited" : ""
                  }
                />
              </span>
            </div>
            <div className="tx-color-tool-actions">
              <button type="button" {...inspect(/screen sample action/)}>
                <Icon name="device-desktop" />
                Screen sample
              </button>
              <button type="button" {...inspect(/add to swatches action/)}>
                <Icon name="add" />
                Add to swatches
              </button>
              <button type="button" {...inspect(/canvas eyedropper action/)}>
                <Icon name="color-mode" />
                Canvas sample
              </button>
            </div>
          </>
        )}
        {contour && (
          <div
            className="tx-contour-options"
            {...inspect(/contour graph|preset|contour|curve/)}
          >
            {["Linear", "Cone", "Ring", "Steps"].map((name, index) => (
              <div
                key={name}
                className={index === 1 ? "tx-contour-selected" : ""}
              >
                <svg viewBox="0 0 60 38">
                  <path
                    d={
                      index === 0
                        ? "M2 36L58 2"
                        : index === 1
                          ? "M2 36L30 2L58 36"
                          : index === 2
                            ? "M2 36Q30 -15 58 36"
                            : "M2 36H20V24H40V12H58V2"
                    }
                  />
                </svg>
                <span>{name}</span>
              </div>
            ))}
          </div>
        )}
        {contour && (
          <div
            className="tx-contour-point-controls"
            {...inspect(/point controls/)}
          >
            Point X <b>{state === "editing" ? "0.42" : "0.25"}</b> Y <b>0.72</b>
            <button type="button" {...inspect(/preset.library actions/)}>
              Presets…
            </button>
          </div>
        )}
        {error && unsaved && (
          <div
            className="tx-validation-message"
            {...inspect(/save failure feedback/)}
          >
            <Icon name="error" />
            The document could not be saved. Your changes remain available.
          </div>
        )}
        {(photo ||
          unsaved ||
          node.elements.some((e) =>
            /checkbox|remember|confirmation/i.test(e.name),
          )) && (
          <div
            className={`tx-dialog-checkbox ${focusCheckbox ? "tx-focused" : ""}`}
            role="checkbox" aria-checked={checked}
            {...inspect(
              /preview toggle|apply to all checkbox|remember decision checkbox|checkbox toggle|checkbox|remember|confirmation/,
            )}
          >
            <span className={checked ? "is-checked" : ""}>
              {checked && <Icon name="check" />}
            </span>
            <label>
              {surfer
                ? "Remember this decision for this session"
                : photo && !unsaved
                  ? "Preview changes"
                  : unsaved
                    ? "Apply to all documents"
                    : "Do not ask again"}
            </label>
          </div>
        )}
      </div>
      <div
        className="tx-modal-actions"
        {...inspect(/button row|action row|buttons|actions/)}
      >
        {unsaved && (
          <button
            type="button"
            className="tx-danger-action"
            {...inspect(/don.t save action|destructive|discard|don.t save/)}
          >
            Don't Save
          </button>
        )}
        <span />
        {!surfer && (
          <button
            type="button"
            className={`tx-dialog-primary ${focusPrimary ? "tx-focused" : ""}`}
            {...inspect(
              /primary action|save action|ok action|primary|confirm|accept|save|ok/,
            )}
          >
            {photo && !unsaved
              ? "OK"
              : unsaved
                ? state === "saving"
                  ? "Saving…"
                  : "Save"
                : input
                  ? "Create"
                  : "Continue"}
          </button>
        )}
        {split && <div className="tx-co-split-actions" {...inspect(/split.button dropdown/)}>
          <span className="tx-co-split-trigger" aria-label="More confirmation actions"><Icon name="chevron-down"/></span>
          {state === "submenu-open" && <div role="menu" className="tx-context-menu tx-co-split-menu"><div className="tx-menu-row tx-menu-row-selected">Continue</div><div className="tx-menu-row">Continue and keep open</div></div>}
        </div>}
        {surfer && (
          <button
            type="button"
            className="tx-dialog-primary"
            {...inspect(/primary|reload|confirm/)}
          >
            Reload
          </button>
        )}
        <button
          type="button" className={focusCancel ? "tx-focused" : ""}
          {...inspect(
            /leave action|cancel action|secondary.cancel actions|cancel|secondary|reject/,
          )}
        >
          {surfer ? "Leave" : "Cancel"}
        </button>
      </div>
    </div>
  );
  return (
    <SpecimenOwnerFrame
      node={node}
      state={state}
      bind={bind}
      variant={surfer ? "waveform" : photo ? "photo" : "code"}
    >
      {!photo && !surfer && (
        <div
          className={`tx-modal-backdrop ${hasState(state, "backdrop") ? "tx-backdrop-clicked" : ""}`}
          {...inspect(/backdrop|scrim|blocker/)}
        />
      )}
      {child && (
        <div
          className="tx-dialog-stack-parent"
          {...inspect(/parent layer style surface/)}
        >
          <strong>Layer Style</strong>
          <p>Drop Shadow · Opacity 45%</p>
          <div>
            Preview <Icon name="check" />
          </div>
          <span>Parent dialog remains below its child</span>
        </div>
      )}
      <div
        {...inspect(/shadow container/)}
        className={`tx-modal-position ${photo ? "tx-photo-position" : ""} ${surfer ? "tx-modeless-position" : ""} ${child ? "tx-child-dialog-position" : ""}`}
      >
        {body}
        {state === "child-open" && (
          <div className="tx-layer-color-child" {...inspectOwner(props, "photocraft.layer-style-color-picker", /child color picker/)}>
            <strong>Color Picker</strong>
            <div className="tx-color-gradient" {...inspectOwner(props, "photocraft.layer-style-color-picker", /color field.strip/)}>
              <i />
            </div>
            <div className="tx-layer-child-actions">
              <span>New #2E76BD</span>
              <button type="button" {...inspectOwner(props, "photocraft.layer-style-color-picker", /ok action/)}>OK</button>
              <button type="button" {...inspectOwner(props, "photocraft.layer-style-color-picker", /cancel action/)}>Cancel</button>
            </div>
          </div>
        )}
      </div>
      {hasState(state, "backdrop") && (
        <div className="tx-dialog-behavior-note">
          <Icon name="info" />
          Backdrop press returns focus to the dialog
        </div>
      )}
      {photo && state === "sampling" && (
        <div
          className="tx-photo-sampling"
          {...inspect(/canvas eyedropper action|screen sample action/)}
        >
          <Icon name="color-mode" />
          Sampling the canvas · Esc to stop
        </div>
      )}
      {photo && (
        <div className="tx-photo-layer-note">
          <Icon name="layers" />
          {child
            ? "Only the top dialog receives dialog input"
            : "Canvas pan and zoom remain available"}
        </div>
      )}
    </SpecimenOwnerFrame>
  );
}
