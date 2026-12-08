// @gui3/codeoss-app EditorPane specimen: the contrib/gui3 registrations and the 48-profile configuration matrix.
import { useMemo } from "react";
import { Badge } from "@gui3/primitives";
import { CODE_OSS_BASELINE, CONTRIBUTION_ROOT, allProfiles, createMemoryRegistrar, registerGui3Contribution } from "@gui3/codeoss-app";

const Empty = () => null;
export default function CodeOssAppPane() {
  const entries = useMemo(() => { const { registrar, entries } = createMemoryRegistrar(); registerGui3Contribution(registrar, { explorer: Empty, editor: Empty }); return entries; }, []);
  const profiles = allProfiles();
  return (
    <section className="g3wb-pane" aria-label="Code-OSS fork app">
      <p className="g3wb-lede">Code-OSS {CODE_OSS_BASELINE} · contribution root <code>{CONTRIBUTION_ROOT}</code> · seam audit keeps 95% of the fork diff inside it.</p>
      <div className="g3wb-row"><Badge>{entries.containers.length} view containers</Badge><Badge>{entries.views.length} views</Badge><Badge>{entries.editors.length} editors</Badge><Badge>{entries.commands.length} commands</Badge></div>
      <ul>{entries.commands.map(c => <li key={c.id}><code>{c.id}</code> {c.title}{c.keybinding === undefined ? "" : ` (${c.keybinding})`}</li>)}</ul>
      <table className="g3wb-table" aria-label="48 profiles">
        <thead><tr><th scope="col">#</th><th scope="col">Theme</th><th scope="col">Density</th><th scope="col">Activity bar</th><th scope="col">Tabs</th></tr></thead>
        <tbody>{profiles.map((p, i) => <tr key={i}><td>{i + 1}</td><td>{p.theme}</td><td>{p.density}</td><td>{p.activityBar}</td><td>{p.tabs}</td></tr>)}</tbody>
      </table>
    </section>
  );
}
