// Command palette for the atlas shell: a modal dialog with a combobox over the bar commands.
// ArrowUp/Down move the active option, Enter runs it, Escape cancels; either way focus returns to the
// exact element that opened the palette.
function element(document, tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  for (const child of children) node.append(child);
  return node;
}

export function openPalette(document, { commands, router, opener }) {
  document.querySelector(".atlas-palette")?.remove();
  const input = element(document, "input", { type: "text", role: "combobox", "aria-expanded": "true", "aria-controls": "atlas-palette-list", "aria-autocomplete": "list", "aria-label": "Type a command", "data-part": "palette-input", autocomplete: "off" });
  const list = element(document, "ul", { role: "listbox", id: "atlas-palette-list", "aria-label": "Commands" });
  const dialog = element(document, "div", { role: "dialog", "aria-modal": "true", "aria-label": "Command palette", class: "atlas-palette", "data-part": "palette" }, input, list);
  let active = 0;
  let shown = commands.filter(command => command.id !== "workbench.action.showCommands");
  const paint = () => {
    const query = input.value.trim().toLowerCase();
    shown = commands.filter(command => command.id !== "workbench.action.showCommands" && command.title.toLowerCase().includes(query));
    active = Math.min(active, Math.max(0, shown.length - 1));
    list.replaceChildren(...shown.map((command, index) => {
      const option = element(document, "li", { role: "option", id: `atlas-palette-${index}`, "data-command": command.id, "aria-selected": String(index === active) },
        command.title, element(document, "span", { class: "atlas-keybinding" }, command.keybinding ?? ""));
      option.addEventListener("mousedown", event => { event.preventDefault(); run(command.id); });
      return option;
    }));
    if (shown.length) input.setAttribute("aria-activedescendant", `atlas-palette-${active}`);
    else input.removeAttribute("aria-activedescendant");
  };
  const close = () => {
    dialog.remove();
    if (opener && typeof opener.focus === "function" && opener.isConnected) opener.focus();
  };
  const run = id => { close(); router.execute(id, { source: "palette", trigger: opener }); };
  input.addEventListener("input", () => { active = 0; paint(); });
  dialog.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); }
    else if (event.key === "ArrowDown") { event.preventDefault(); active = Math.min(active + 1, shown.length - 1); paint(); }
    else if (event.key === "ArrowUp") { event.preventDefault(); active = Math.max(active - 1, 0); paint(); }
    else if (event.key === "Home" && event.target !== input) { event.preventDefault(); active = 0; paint(); }
    else if (event.key === "End" && event.target !== input) { event.preventDefault(); active = shown.length - 1; paint(); }
    else if (event.key === "Enter" && shown[active]) { event.preventDefault(); run(shown[active].id); }
    else if (event.key === "Tab") { event.preventDefault(); input.focus(); }
  });
  paint();
  document.body.append(dialog);
  input.focus();
  return dialog;
}
