import {forwardRef, useId, useImperativeHandle, useMemo, useState} from "react";
import type {InputHTMLAttributes, KeyboardEvent} from "react";
import {AnchoredLayer, useOwnerLayoutEffect} from "./AnchoredLayer.js";
import {changeCommand} from "./fieldCommand.js";
import type {FieldCommandProps} from "./fieldCommand.js";
import {classes} from "./classes.js";

export interface ComboboxOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}
type ComboboxField = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "children" | "onChange" | "onCommand" |
  "role" | "value" | "defaultValue" | "readOnly" | "list" | "required" | "onSelect">;
export interface ComboboxProps extends ComboboxField, FieldCommandProps {
  readonly options: readonly ComboboxOption[];
  readonly value?: string;
  readonly defaultValue?: string;
  readonly emptyText?: string;
  readonly onQueryChange?: (query: string) => void;
  readonly filterOption?: (option: ComboboxOption, query: string) => boolean;
}
const matchLabel = (option: ComboboxOption, query: string) => option.label.toLowerCase().includes(query.toLowerCase());

export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  {options, value, defaultValue, emptyText = "No matches", entityId, onCommand, onQueryChange, filterOption = matchLabel,
    disabled, className, name, form, onFocus, onBlur, onClick, onKeyDown, ...field}, ref
) {
  const id = useId();
  const [trigger, setTrigger] = useState<HTMLInputElement | null>(null);
  useImperativeHandle(ref, () => trigger!, [trigger]);
  const [internal, setInternal] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null);
  const [candidate, setCandidate] = useState<string | null>(null);
  const committed = value ?? internal;
  const chosen = options.find(option => option.value === committed);
  const displayed = useMemo(() => query === null ? options : options.filter(option => filterOption(option, query)),
    [options, query, filterOption]);
  const enabled = displayed.filter(option => !option.disabled);
  const active = enabled.find(option => option.value === candidate);
  const expanded = !disabled && open;
  const optionId = (option: ComboboxOption) => id + "-o-" + encodeURIComponent(option.value);
  const activeId = expanded && active ? optionId(active) : undefined;
  useOwnerLayoutEffect(() => {
    if (activeId && trigger) trigger.ownerDocument.getElementById(activeId)?.scrollIntoView({block: "nearest"});
  }, [trigger, activeId]);
  const close = () => { setOpen(false); setQuery(null); setCandidate(null); };
  useOwnerLayoutEffect(() => { if (disabled) close(); }, [disabled]);
  const commit = (option: ComboboxOption) => {
    if (disabled || option.disabled) return;
    if (value === undefined) setInternal(option.value);
    onCommand?.(changeCommand(option.value, entityId));
    close();
  };
  const move = (direction: number) => {
    const current = enabled.findIndex(option => option.value === active?.value);
    const next = current < 0 ? (direction > 0 ? 0 : enabled.length - 1) :
      Math.min(enabled.length - 1, Math.max(0, current + direction));
    setCandidate(enabled[next]?.value ?? null);
    setOpen(true);
  };
  const navigate = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      move(event.key === "ArrowDown" ? 1 : -1);
    } else if (expanded && event.key === "Enter") {
      event.preventDefault();
      if (active) commit(active);
    } else if (expanded && event.key === "Tab") close();
  };
  const listLabel = field["aria-label"] || Array.from(trigger?.labels ?? [], label => label.textContent).join(" ").trim() || "Options";
  return <>
    <input {...field} form={form} ref={setTrigger} role="combobox" type="text" autoComplete="off" disabled={disabled}
      className={classes("gui3-field", className)} aria-autocomplete="list" aria-expanded={expanded}
      aria-controls={expanded ? id : undefined} aria-activedescendant={activeId}
      value={expanded && query !== null ? query : chosen?.label ?? ""} onFocus={onFocus}
      onKeyDown={navigate} onClick={event => {
        onClick?.(event);
        if (!event.defaultPrevented && !expanded) { setCandidate(chosen?.value ?? null); setOpen(true); }
      }} onBlur={event => { onBlur?.(event); close(); }}
      onChange={event => {
        const next = event.currentTarget.value;
        setQuery(next);
        const first = options.find(option => !option.disabled && filterOption(option, next));
        setCandidate(first?.value ?? null);
        setOpen(true);
        onQueryChange?.(next);
      }} />
    {name && <input type="hidden" name={name} form={form} value={committed ?? ""} disabled={disabled} />}
    {expanded && <AnchoredLayer trigger={trigger} className="gui3-combobox-list" matchTriggerWidth onDismiss={close}>
      <div role="listbox" id={id} aria-label={listLabel} aria-labelledby={field["aria-labelledby"]}>
        {displayed.length === 0 && <div role="option" aria-selected={false} aria-disabled="true"
          className="gui3-combobox-option">{emptyText}</div>}
        {displayed.map(option => <div role="option" key={option.value} id={optionId(option)}
          aria-selected={option.value === committed} aria-disabled={option.disabled || undefined}
          data-active={option.value === active?.value} className="gui3-combobox-option"
          onPointerDown={event => event.preventDefault()} onPointerMove={() => { if (!option.disabled) setCandidate(option.value); }}
          onClick={() => commit(option)}>{option.label}</div>)}
      </div>
    </AnchoredLayer>}
  </>;
});
