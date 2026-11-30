import {useId} from "react";

interface Sample {time:number;label:string;value:number}

function FigureCaption({children}: {children:string}) {
  return <figcaption>{children}</figcaption>;
}

const xAtTime = (time:number,start:number,end:number) => 27 + 266*(time-start)/(end-start);

export function TraceFigure({samples, committed, preview}: {samples:readonly Sample[];committed:number;preview:number|null}) {
  const title=useId();
  const end=samples[samples.length-1]!.time+5;
  const x=(i:number)=>xAtTime(samples[i]!.time,5,end);
  const y=(i:number)=>56-samples[i]!.value*6;
  const path=samples.map((_,i)=>(i===0?"M":"L")+x(i)+" "+y(i)).join(" ");
  return <figure className="wf-figure"><FigureCaption>Trace samples · synthetic data</FigureCaption>
    <svg viewBox="0 0 320 98" role="img" aria-labelledby={title}><title id={title}>Trace values, playback at {samples[committed]!.time} ms{preview===null?"":", preview at "+samples[preview]!.time+" ms"}</title>
      <path className="wf-chart-axis" d="M27 60 H293"/>
      <path className="wf-chart-line" d={path}/>
      {samples.map((s,i)=><g key={s.time}><circle className="wf-chart-dot" cx={x(i)} cy={y(i)} r="3.5"/>
        <text className="wf-chart-label" x={x(i)} y="75" textAnchor="middle">{s.time} ms</text></g>)}
      <path className="wf-commit-marker" d={`M${x(committed)} 8 V59 M${x(committed)-4} 8 L${x(committed)} 14 L${x(committed)+4} 8 Z`}/>
      {preview!==null && <g><path className="wf-preview-marker" d={`M${x(preview)} 16 V59`}/>
        <circle cx={x(preview)} cy={y(preview)} r="7" className="wf-preview-ring"/></g>}
      <text className="wf-chart-label" x="24" y="92">▼ Playback</text>
      <text className="wf-chart-label" x="168" y="92">○ Preview</text>
    </svg></figure>;
}

interface PlotState {time:number;span:number}
export function PlotPair({a,b}: {a:PlotState;b:PlotState}) {
  const title=useId();
  return <figure className="wf-figure"><FigureCaption>Cursor and visible interval · synthetic data</FigureCaption>
    <svg viewBox="0 0 320 106" role="img" aria-labelledby={title}><title id={title}>Plot A cursor {a.time} ms, span {a.span} ms. Plot B cursor {b.time} ms, span {b.span} ms.</title>
      {[a,b].map((p,i)=>{
        const y=23+i*49;
        const start=Math.floor(p.time/p.span)*p.span;
        const x=xAtTime(p.time,start,start+p.span);
        return <g key={i}>
          <text x="6" y={y+4} className="wf-chart-label">{i===0?"A":"B"}</text>
          <path className="wf-chart-axis" d={`M27 ${y-3} v6 M27 ${y} H293 M293 ${y-3} v6`}/>
          <text x="27" y={y+19} className="wf-chart-label">{start} ms</text><text x="293" y={y+19} textAnchor="end" className="wf-chart-label">{start+p.span} ms</text>
          <path className="wf-commit-marker" d={`M${x} ${y-9} V${y+4} M${x-3} ${y-9} L${x} ${y-4} L${x+3} ${y-9} Z`}/>
          <text x={x+2} y={y-13} textAnchor={x>265?"end":"start"} className="wf-chart-label">{p.time} ms</text>
        </g>;
      })}
    </svg></figure>;
}

export function KeyframeFigure({frames,playhead}: {frames:readonly {time:number;value:string}[];playhead:number}) {
  const title=useId();
  const y=(value:number)=>58-0.37*value;
  const activeX=xAtTime(playhead,0,30);
  return <figure className="wf-figure"><FigureCaption>Opacity keyframes · synthetic clip</FigureCaption>
    <svg viewBox="0 0 320 83" role="img" aria-labelledby={title}><title id={title}>Playhead {playhead} ms. {frames.length} saved opacity keyframes.</title>
      <path className="wf-chart-axis" d="M27 12 V61 H293"/>
      <text x="5" y="20" className="wf-chart-label">%</text>
      {[0,10,20,30].map(t=><g key={t}><path className="wf-chart-axis" d={`M${xAtTime(t,0,30)} 59 v4`}/>
        <text x={xAtTime(t,0,30)} y="76" textAnchor="middle" className="wf-chart-label">{t} ms</text></g>)}
      <path className="wf-preview-marker" d={`M${activeX} 12 V61`}/>
      {frames.map(frame=>{const x=xAtTime(frame.time,0,30),cy=y(Number(frame.value));return <g key={frame.time}>
        <path className="wf-chart-diamond" d={`M${x} ${cy-4} l4 4 l-4 4 l-4 -4 Z`}/>
        <text x={x+8} y={cy+3} className="wf-chart-label">{frame.value}%</text>
      </g>;})}
    </svg></figure>;
}
