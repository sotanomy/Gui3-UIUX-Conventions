import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { RiveFrame, Section, Field, Dial } from "./RiveFrame";
export function RiveGraph({ state, bind }: RenderProps) {
  const selected = state === "transition";
  const playing = state === "playing";
  return <RiveFrame animate><div className="cv-main"><div className="cv-center">
    <div className={'cv-stage cv-playstage'+(playing?' running':'')} {...bind(3)}>
      {playing && <div className="cv-playhead" {...bind(4)}><Icon name="debug-stop"/> Dial controller · Playback</div>}
      <Dial active={playing}/>
    </div>
    <div className="cv-graph" {...bind(0)}><div className="cv-graphtitle"><Icon name="type-hierarchy"/> Dial controller <small>Layer 1</small></div>
      <div className="cv-chain"><i>Entry</i><em>→</em><b className={!playing?'cv-lit':''}>Idle</b><span {...bind(1)} className={'cv-edge '+(selected?'selected':'')}>→</span><b className={playing?'cv-lit':''}>Engaged</b></div>
    </div></div>
    <aside className="cv-inspector"><strong>{selected?'Transition':playing?'Playback':'State machine'}</strong>
    {selected ? <><Section title="Idle → Engaged"><Field name="Duration" value="180 ms"/></Section><div {...bind(2)}><Section title="Conditions"><Field name="engaged" value="= true"/></Section></div></> : <Section title={playing?'Active state':'Layers'}><Field name={playing?'Layer 1':'1'} value={playing?'Engaged':'Dial'}/></Section>}
    </aside></div></RiveFrame>;
}
