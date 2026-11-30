import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { Dial, RiveFrame, Field } from "./RiveFrame";

const duration = 60;
const tracks = [
  { name: "Rotation", keys: [0, 15, 36, 60] },
  { name: "Opacity", keys: [0, 27, 51] },
];
const position = (frame: number) => `${frame / duration * 100}%`;

export function RiveTimeline({ state, bind }: RenderProps) {
  const inWorkArea = state === "work-area";
  const frame = state === "keys" ? 0 : inWorkArea ? 18 : 36;
  return <RiveFrame animate>
    <div className="cv-stage cv-time-stage"><Dial progress={frame / duration} /></div>
    <div className="cv-timeline">
      <div className="cv-graphtitle">
        <Icon name="debug-start" />Sweep
        <div className="cv-clock-anchor">
          <small className={state === "settings" ? "is-open" : ""}>{frame} f <Icon name="chevron-up" /></small>
          {state === "settings" && <div className="cv-timeopts" {...bind(4)}>
            <b>Timeline settings</b><Field name="Current" value={frame + " f"} /><Field name="Duration" value={duration + " f"} />
            <Field name="Speed" value="1×" /><Field name="Snap keys" value="60 fps" />
          </div>}
        </div>
      </div>
      <div className="cv-timegrid">
        <div className="cv-time-names" {...bind(0)}><span>Dial face</span>{tracks.map(track => <span key={track.name}>{track.name}</span>)}</div>
        <div className="cv-tracks"><div className="cv-track-axis">
          <div {...bind(1)} className="cv-ruler">
            {[0, 15, 30, 45, 60].map(tick => <span key={tick} style={{left: position(tick)}}>{tick} f</span>)}
            <i aria-label={`Frame ${frame}`} style={{left:position(frame)}}/>
          </div>
          {inWorkArea && <div className="cv-workrange" {...bind(3)} aria-label="Work area from frame 12 to frame 48" />}
          <div className="cv-keyfield" {...bind(2)}>{tracks.map(track =>
            <div key={track.name}>{track.keys.map(key => <i key={key} style={{left:position(key)}} />)}</div>
          )}</div>
        </div></div>
      </div>
    </div>
  </RiveFrame>;
}
