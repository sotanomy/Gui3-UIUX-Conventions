import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@gui3/ux-core/icons";
import { AtlasFrame } from "./AtlasFrame.js";
const standardUrl = "https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK";
const specimensUrl = "https://ui-container-atlas.duongtu.chatgpt.site";
function StateViews({ states, initialState, caseId, onPreview, }) {
    const [id, setId] = useState(initialState ?? states[0]?.id);
    const state = states.find((item) => item.id === id) ?? states[0];
    if (!state)
        return null;
    return (_jsxs("section", { className: "g3af-stateview", "aria-label": "Authored states", children: [_jsxs("label", { children: ["State", _jsx("select", { value: state.id, onChange: (event) => setId(event.target.value), children: states.map((item) => (_jsx("option", { value: item.id, children: item.title }, item.id))) })] }), _jsxs("dl", { children: [_jsx("dt", { children: "Action" }), _jsx("dd", { children: state.action }), _jsx("dt", { children: "Expected" }), _jsx("dd", { children: state.expected }), _jsx("dt", { children: "Focus before" }), _jsx("dd", { children: state.focus.before }), _jsx("dt", { children: "Focus after" }), _jsx("dd", { children: state.focus.after })] }), _jsxs("div", { className: "g3af-state-links", children: [_jsx("a", { href: caseHash(caseId, state.id), onClick: onPreview, children: "Open live state" }), _jsx("a", { href: state.staticUrl, children: "Open static state" })] })] }));
}
function readRoute() {
    const params = new URLSearchParams(typeof window === "undefined" ? "" : window.location.hash.slice(1));
    return {
        caseId: params.get("case") ?? "",
        stateId: params.get("state") ?? "",
    };
}
function caseHash(id, stateId) {
    const params = new URLSearchParams({ case: id });
    if (stateId)
        params.set("state", stateId);
    return "#" + params.toString();
}
function wide() {
    return (typeof window !== "undefined" &&
        window.matchMedia("(min-width: 901px)").matches);
}
function MountedCase({ render, stateId, }) {
    return render(stateId);
}
function SourceView({ source }) {
    const [message, setMessage] = useState("");
    const output = useRef(null);
    async function copy() {
        try {
            await navigator.clipboard.writeText(source);
            setMessage("Copied");
        }
        catch {
            if (!output.current)
                return;
            const selection = window.getSelection();
            const range = document.createRange();
            range.selectNodeContents(output.current);
            selection?.removeAllRanges();
            selection?.addRange(range);
            setMessage("Source selected. Use your browser’s Copy command.");
        }
    }
    return (_jsxs("div", { className: "g3af-codepane", children: [_jsxs("div", { className: "g3af-codeactions", children: [_jsx("span", { "aria-live": "polite", children: message }), _jsx("button", { onClick: copy, children: "Copy source" })] }), _jsx("pre", { tabIndex: 0, children: _jsx("code", { ref: output, children: source }) })] }));
}
export function ConventionAtlas({ title, cases, defaultCaseId, }) {
    const prefix = useId();
    const [route, setRoute] = useState(readRoute);
    const [replay, setReplay] = useState(0);
    const [tab, setTab] = useState(0);
    const [theme, setTheme] = useState("light");
    const [density, setDensity] = useState("compact");
    const [query, setQuery] = useState("");
    const [isWide, setIsWide] = useState(wide);
    const [explorer, setExplorer] = useState(wide);
    const [inspector, setInspector] = useState(wide);
    const search = useRef(null);
    const explorerButton = useRef(null);
    const inspectorButton = useRef(null);
    const previewHeading = useRef(null);
    const tabRefs = useRef([]);
    useEffect(() => {
        const onHash = () => {
            setRoute(readRoute());
            setReplay(0);
            setTab(0);
        };
        const changeSize = () => {
            const next = wide();
            setIsWide(next);
            setExplorer(next);
            setInspector(next);
        };
        const media = window.matchMedia("(min-width: 901px)");
        window.addEventListener("hashchange", onHash);
        media.addEventListener("change", changeSize);
        return () => {
            window.removeEventListener("hashchange", onHash);
            media.removeEventListener("change", changeSize);
        };
    }, []);
    const active = cases.find((item) => item.id === route.caseId) ??
        cases.find((item) => item.id === defaultCaseId) ??
        cases[0];
    const seed = active?.states?.find((state) => state.id === route.stateId)?.id;
    const tabs = active?.states?.length
        ? ["Live preview", "React source", "States"]
        : ["Live preview", "React source"];
    const filtered = cases.filter((item) => (item.title + " " + item.group + " " + item.convention)
        .toLowerCase()
        .includes(query.trim().toLowerCase()));
    const groups = [...new Set(filtered.map((item) => item.group))];
    function showSearch() {
        setExplorer(true);
        if (!wide())
            setInspector(false);
        requestAnimationFrame(() => search.current?.focus());
    }
    const titlebar = (_jsxs("header", { children: [_jsx("strong", { children: title }), _jsxs("div", { className: "g3af-selects", children: [_jsxs("select", { "aria-label": "Theme", title: "Theme", value: theme, onChange: (event) => setTheme(event.target.value), children: [_jsx("option", { value: "light", children: "GitHub Light Default" }), _jsx("option", { value: "dark", children: "One Dark Pro" }), _jsx("option", { value: "hc-light", children: "High Contrast Light" }), _jsx("option", { value: "hc-dark", children: "High Contrast Dark" })] }), _jsxs("select", { "aria-label": "Density", title: "Density", value: density, onChange: (event) => setDensity(event.target.value), children: [_jsx("option", { value: "compact", children: "Compact" }), _jsx("option", { value: "comfortable", children: "Comfortable" }), _jsx("option", { value: "touch", children: "Touch" })] })] })] }));
    const rail = (_jsxs("nav", { "aria-label": "Activity bar", children: [_jsx("button", { ref: explorerButton, title: "Case explorer", "aria-label": "Case explorer", "aria-controls": prefix + "-explorer", "aria-expanded": explorer, onClick: () => {
                    setExplorer(!explorer);
                    if (!wide())
                        setInspector(false);
                }, children: _jsx(Icon, { name: "list-tree", size: "activity" }) }), _jsx("button", { title: "Search cases", "aria-label": "Search cases", onClick: showSearch, children: _jsx(Icon, { name: "search", size: "activity" }) }), _jsx("button", { ref: inspectorButton, title: "Case inspector", "aria-label": "Case inspector", "aria-controls": prefix + "-inspector", "aria-expanded": inspector, onClick: () => {
                    setInspector(!inspector);
                    if (!wide())
                        setExplorer(false);
                }, children: _jsx(Icon, { name: "inspect", size: "activity" }) })] }));
    const tree = (_jsxs("aside", { id: prefix + "-explorer", "aria-label": "Case explorer", onKeyDown: (event) => {
            if (event.key === "Escape") {
                setExplorer(false);
                explorerButton.current?.focus();
            }
        }, children: [_jsx("h2", { className: "g3af-view-title", children: "Explorer" }), _jsxs("div", { className: "g3af-query", children: [_jsx(Icon, { name: "search", size: 14 }), _jsx("input", { ref: search, type: "search", value: query, placeholder: "Filter cases\u2026", "aria-label": "Filter cases", onChange: (event) => setQuery(event.target.value) })] }), _jsx("nav", { "aria-label": "Cases", children: groups.map((group) => (_jsxs("details", { open: true, children: [_jsx("summary", { children: group }), filtered
                            .filter((item) => item.group === group)
                            .map((item) => (_jsx("a", { href: caseHash(item.id), "aria-current": item.id === active?.id ? "page" : undefined, onClick: () => {
                                setTab(0);
                                if (!wide()) {
                                    setExplorer(false);
                                    requestAnimationFrame(() => previewHeading.current?.focus());
                                }
                            }, children: item.title }, item.id)))] }, group))) }), !filtered.length && _jsx("p", { className: "g3af-empty", children: "No matching cases." })] }));
    const editor = (_jsx("section", { "aria-label": "Case editor", inert: !isWide && (explorer || inspector), children: active ? (_jsxs(_Fragment, { children: [_jsx("div", { role: "tablist", "aria-label": "Case views", className: "g3af-tabs", children: tabs.map((label, i) => (_jsx("button", { ref: (element) => {
                            tabRefs.current[i] = element;
                        }, role: "tab", id: prefix + "-tab-" + i, "aria-controls": prefix + "-panel-" + i, "aria-selected": tab === i, tabIndex: tab === i ? 0 : -1, onClick: () => setTab(i), onKeyDown: (event) => {
                            if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key))
                                return;
                            event.preventDefault();
                            const next = event.key === "Home"
                                ? 0
                                : event.key === "End"
                                    ? tabs.length - 1
                                    : (i +
                                        (event.key === "ArrowRight"
                                            ? 1
                                            : tabs.length - 1)) %
                                        tabs.length;
                            setTab(next);
                            tabRefs.current[next]?.focus();
                        }, children: label }, label))) }), _jsxs("div", { className: "g3af-path", children: [_jsx("span", { children: title }), " / ", active.group, " / ", active.title] }), _jsxs("div", { role: "tabpanel", id: prefix + "-panel-0", "aria-labelledby": prefix + "-tab-0", hidden: tab !== 0, children: [_jsx("h1", { ref: previewHeading, tabIndex: -1, children: active.title }), !!active.states?.length && (_jsxs("div", { className: "g3af-seed-controls", children: [_jsxs("label", { children: ["Specimen state", _jsxs("select", { value: seed ?? "", onChange: (event) => {
                                                window.location.hash = caseHash(active.id, event.target.value);
                                            }, children: [_jsx("option", { value: "", children: "Initial state" }), active.states.map((state) => (_jsx("option", { value: state.id, children: state.title }, state.id)))] })] }), _jsx("button", { onClick: () => setReplay((value) => value + 1), children: "Reset specimen" })] })), _jsx("div", { className: "g3af-live", children: _jsx(MountedCase, { render: active.render, stateId: seed }, JSON.stringify([active.id, seed, replay])) })] }), _jsx("div", { role: "tabpanel", id: prefix + "-panel-1", "aria-labelledby": prefix + "-tab-1", hidden: tab !== 1, children: _jsx(SourceView, { source: active.source }, active.id) }), !!active.states?.length && (_jsx("div", { hidden: tab !== 2, role: "tabpanel", id: prefix + "-panel-2", "aria-labelledby": prefix + "-tab-2", children: _jsx(StateViews, { caseId: active.id, initialState: seed, states: active.states, onPreview: () => setTab(0) }, JSON.stringify([active.id, seed])) }))] })) : (_jsx("p", { className: "g3af-empty", children: "No cases registered." })) }));
    const inspectorPanel = (_jsxs("aside", { id: prefix + "-inspector", "aria-label": "Case inspector", onKeyDown: (event) => {
            if (event.key === "Escape") {
                setInspector(false);
                inspectorButton.current?.focus();
            }
        }, children: [_jsx("h2", { className: "g3af-view-title", children: "Case inspector" }), active && (_jsxs(_Fragment, { children: [_jsxs("section", { className: "g3af-notes", children: [_jsx("h3", { children: "Convention" }), _jsx("p", { children: active.convention }), active.action && (_jsxs(_Fragment, { children: [_jsx("h3", { children: "Try" }), _jsx("p", { children: active.action })] })), _jsx("h3", { children: "Expected behavior" }), _jsx("p", { children: active.expected })] }), _jsxs("details", { open: true, children: [_jsx("summary", { children: "Keyboard" }), _jsx("p", { children: active.keyboard })] }), _jsxs("details", { open: true, children: [_jsx("summary", { children: "References" }), _jsxs("dl", { children: [_jsx("dt", { children: "Binding standard" }), _jsx("dd", { children: _jsx("a", { href: standardUrl, target: "_blank", rel: "noreferrer", children: "GUI3 Latest Standard" }) }), _jsx("dt", { children: "Design specimens" }), _jsx("dd", { children: _jsx("a", { href: specimensUrl, target: "_blank", rel: "noreferrer", children: "UI Container Atlas" }) }), active.references?.map((ref) => (_jsx("dd", { children: _jsx("a", { href: ref.url, target: "_blank", rel: "noreferrer", children: ref.label }) }, ref.url)))] })] })] }))] }));
    return (_jsx(AtlasFrame, { theme: theme, density: density, className: "g3af-catalog", titlebar: titlebar, activitybar: rail, explorer: tree, explorerOpen: explorer, editor: editor, inspector: inspectorPanel, inspectorOpen: inspector, statusbar: _jsxs("footer", { children: [_jsx("span", { children: active?.group }), _jsx("span", { children: active?.title }), _jsxs("span", { children: [cases.length, " cases"] })] }) }));
}
