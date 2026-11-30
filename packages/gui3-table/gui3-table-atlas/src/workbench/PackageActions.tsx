import { useState } from "react";
import {
  componentName,
  packageFilename,
  packageName,
  downloadPackage,
} from "../packages/react-package";
import { copyText, type Appearance } from "./use-recipe-source";
export function PackageActions({
  id,
  prefs,
  copy,
}: {
  id: string;
  prefs: Appearance;
  copy: () => void;
}) {
  const [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false),
    [message, setMessage] = useState("");
  const command = "npm install ./" + packageFilename(id);
  async function get() {
    setBusy(true);
    try {
      await downloadPackage(id, prefs);
      setSent(true);
      setMessage("");
    } catch {
      setMessage("Download could not start. Try again or use Copy TSX.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="package-actions">
      <div>
        <button className="primary" disabled={busy} onClick={get}>
          {busy ? "Preparing…" : "Get React package"}
        </button>
        <button className="copy-alt" onClick={copy}>
          Copy TSX
        </button>
      </div>
      {sent && (
        <div className="install-panel">
          <strong>Use in your React app</strong>
          <small>Place the downloaded .tgz in your project folder.</small>
          <code>{command}</code>
          <button
            onClick={async () =>
              setMessage(
                (await copyText(command))
                  ? "Install command copied."
                  : "Select and copy the command above.",
              )
            }
          >
            Copy install command
          </button>
          <pre>
            {"import " +
              componentName(id) +
              ' from "' +
              packageName(id) +
              '";\n\n<' +
              componentName(id) +
              " />"}
          </pre>
          <button onClick={() => setSent(false)}>Close</button>
        </div>
      )}
      {message && <small role="status">{message}</small>}
    </div>
  );
}
