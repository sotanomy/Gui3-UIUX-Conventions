import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cloneElement, isValidElement } from "react";
function region(name, content, hidden = false) {
    if (content == null || content === false)
        return null;
    const regionClass = "g3af-" + name;
    if (isValidElement(content) &&
        typeof content.type === "string") {
        return cloneElement(content, {
            className: [regionClass, content.props.className]
                .filter(Boolean)
                .join(" "),
            hidden: hidden || content.props.hidden,
        });
    }
    return (_jsx("div", { className: regionClass, hidden: hidden, children: content }));
}
export function AtlasFrame(props) {
    const explorerOpen = props.explorerOpen ?? Boolean(props.explorer);
    const inspectorOpen = props.inspectorOpen ?? Boolean(props.inspector);
    return (_jsxs("main", { className: ["gui3-root", "g3af-frame", props.className]
            .filter(Boolean)
            .join(" "), "data-gui3-theme": props.theme ?? "light", "data-gui3-density": props.density ?? "compact", children: [region("titlebar", props.titlebar), _jsxs("div", { className: ["g3af-body", props.bodyClassName].filter(Boolean).join(" "), "data-explorer": explorerOpen, "data-details": inspectorOpen, children: [region("activitybar", props.activitybar), region("explorer", props.explorer, !explorerOpen), region("editor", props.editor), region("inspector", props.inspector, !inspectorOpen)] }), region("statusbar", props.statusbar), props.children] }));
}
