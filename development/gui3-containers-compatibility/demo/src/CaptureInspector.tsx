import { useRef, useState } from "react";
import { Button, Input } from "@gui3/primitives";
import { Card, CollapsibleSection, PreviewModal, ScrollArea, Tabs } from "@gui3/containers";
import { Icon } from "@gui3/ux-core/icons";
import { captureById, lanes, type Capture } from "./captures.js";
import { CaptureTimeline } from "./CaptureTimeline.js";

export interface Activity { id: number; message: string; subject: string; }
export function CaptureProperties({ record }: { record: Capture }) {
  return <dl className="properties"><dt>Source</dt><dd>{record.source}</dd><dt>Clock</dt><dd><code>{record.clock}</code></dd><dt>Group</dt><dd>{record.group}</dd></dl>;
}
function PreviewContent({ subject }: { subject: string }) {
  const record = captureById(subject);
  return <div className="preview-content"><p className="subject-id" data-testid="preview-subject">{record.id}</p><h3>{record.label}</h3>
    <CaptureProperties record={record}/><CaptureTimeline record={record}/>
    <h4>Interval boundaries</h4><dl className="properties">{lanes.map((lane,i) =>
      <div key={lane}><dt>{lane}</dt><dd>{record.offsets[i*2]}–{record.offsets[i*2+1]} ms</dd></div>)}</dl>
  </div>;
}
export function CaptureInspector({ record, activity, recordEvent }: { record: Capture; activity: Activity[]; recordEvent: (message:string, subject:string) => void }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [drafts, setDrafts] = useState<Record<string,string>>({});
  const [tab, setTab] = useState("summary");
  return <article className="inspector" aria-label="Capture inspector">
    <div className="inspector-heading"><div><p className="subject-id" data-testid="editor-subject">{record.id}</p><h2>{record.label}</h2></div>
      <Button ref={trigger} className="preview-trigger" aria-label="Preview capture" onCommand={() => recordEvent("Preview requested", record.id)}><Icon name="inspect"/> Preview capture</Button>
    </div>
    <PreviewModal title="Capture preview" subjectId={record.id} triggerRef={trigger} renderSubject={id => <PreviewContent subject={id}/>}/>
    <Tabs label="Inspector views" value={tab} onValueChange={setTab} items={[
      { id: "summary", label: "Summary", content: <div className="summary-content"><Card className="timeline-card"><CaptureTimeline record={record}/></Card>
        <CollapsibleSection title="Capture metadata" defaultOpen>
          <div className="metadata-body"><CaptureProperties record={record}/><label className="draft-label">Review note<Input value={drafts[record.id] ?? ""} placeholder="Add a note for this capture…" onCommand={event => setDrafts(previous => ({...previous,[record.id]:event.value}))}/></label></div>
        </CollapsibleSection></div> },
      { id: "activity", label: "Activity", content: <ScrollArea label="Session activity" className="history"><h3>Session activity</h3>
        {activity.length ? <ol>{activity.map(event => <li key={event.id}><code>{event.subject}</code><span>{event.message}</span></li>)}</ol> : <p>Use a command or select a capture to record an event.</p>}
      </ScrollArea> }
    ]}/>
  </article>;
}
