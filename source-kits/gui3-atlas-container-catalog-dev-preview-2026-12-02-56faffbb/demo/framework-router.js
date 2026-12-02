// Keep bookmarked package cases on their original URL while loading the catalog by default.
(() => {
  const caseRoute = () =>
    new URLSearchParams(location.hash.slice(1)).has("case");
  const legacy = caseRoute();
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = legacy
    ? "./gui3-convention-case.css"
    : "./container-workbench.css";
  document.head.append(css);
  document.getElementById(legacy ? "cw-root" : "atlas").hidden = true;
  if (legacy) {
    document.title = "Convention cases · GUI3 Atlas Framework";
    document.getElementById("case-catalog-link").hidden = false;
  }
  const script = document.createElement("script");
  script.src = legacy
    ? "./gui3-atlas-framework.js"
    : "./container-workbench.js";
  document.body.append(script);
  window.addEventListener("hashchange", () => {
    if (caseRoute() !== legacy) location.reload();
  });
})();
