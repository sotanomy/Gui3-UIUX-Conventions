// `index.html?registry=stub` keeps the vanilla stub shell (three stub components); anything else loads the React workbench
// built by react/build.mjs. All URLs are relative, so the directory works under a sub-path.
if (new URLSearchParams(window.location.search).get("registry") === "stub") {
  document.getElementById("atlas-root").remove();
  document.querySelector("link[href='./dist/workbench.css']").remove();
  document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: "../tokens.css" }), Object.assign(document.createElement("link"), { rel: "stylesheet", href: "./shell.css" }));
  document.body.insertAdjacentHTML("beforeend", '<a class="atlas-skip" href="#atlas-main" data-skip>Skip to component</a><header id="atlas-titlebar" class="atlas-bar-host"></header><div class="atlas"><nav id="atlas-nav" aria-labelledby="atlas-nav-title"></nav><main id="atlas-main" tabindex="-1"></main></div><footer id="atlas-statusbar" class="atlas-bar-host"></footer>');
  await import("./main.mjs");
} else {
  const script = document.createElement("script");
  script.src = "./dist/workbench.js";
  document.body.append(script);
}
