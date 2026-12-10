interface DevHandoffProps {
  owner: "N08" | "N09";
  details?: boolean;
}
const releaseIndex = "https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit";
const formsFolder = "https://drive.google.com/drive/folders/1NxIL-6JueWLKQKeE1IH9e404bVM0ReHY";
export function DevHandoff({owner, details=false}: DevHandoffProps) {
  return <section className="decision-subsection" aria-label="Dev candidate integration">
    <h3>{owner === "N09" ? "Dev Forms inspector" : "Tree and Forms integration"}</h3>
    <p>N08 Tree and N09 Forms are Dev candidates at 0.1.0-alpha.1. Latest Standard still lists their implementation work in the delivery plan. M5 remains open.</p>
    {owner === "N09" && <nav className="decision-source-links" aria-label="Forms candidate">
      <a href="?atlas=n09">Open N09 Forms Atlas</a>
      <a href={formsFolder} target="_blank" rel="noopener noreferrer">N09 Dev downloads</a>
    </nav>}
    <nav className="decision-source-links" aria-label="Review the Tree and Forms handoff">
      <a href="?atlas=n08-n09">Try the released Tree and Forms pair</a>
      <a href="?atlas=n08-n09-review">Try the unreleased summary-focus correction</a>
      <a href="https://drive.google.com/file/d/1cACkjM73FqObcSJLO1UjMso3yy4vEMBK/view?usp=drivesdk" target="_blank" rel="noopener noreferrer">Download the joint verification kit</a>
      <a href={releaseIndex} target="_blank" rel="noopener noreferrer">Latest Standard release index</a>
    </nav>
    {details && <><p>Keep register 0 selected, enter an invalid Divider value, collapse its tree bank and choose the summary error. The 280 px inspector retains the draft and last committed value in Chromium and Firefox.</p>
      <p>The original Forms Atlas records Chromium testing. In the separate joint replay, a summary error inside a collapsed inspector section stays on its summary button. The correction opens the section and focuses its field. The released npm tarball and supplied source have different public declarations. The Dev verification kit records the differences and a locked source build.</p></>}
  </section>;
}
