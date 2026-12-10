import { Select } from "@gui3/primitives";
import type { Reviews, ReviewStatus, ReviewContext } from "./review-store.js";

export function ReviewPanel({id,review,environment}: {id:string;review:Reviews;environment:()=>ReviewContext}) {
  const record=review.get(id);
  return <section className="case-review" aria-label="Designer review">
    <div className="subsection-title"><h3>Designer review</h3><span>{review.sessionOnly?"Session only · export to keep":record.updatedAt?"Saved on this device":"No review recorded"}</span></div>
    <div className="review-fields"><label>Review status<Select aria-label="Review status" value={record.status} onCommand={c=>review.edit(id,{status:c.value as ReviewStatus},environment())}>
      <option value="needs-review">Needs review</option><option value="pass">Pass</option><option value="issue">Issue</option>
    </Select></label><label>Review notes<textarea aria-label="Review notes" rows={2} value={record.notes} placeholder="Record a finding or change request…" onChange={event=>review.edit(id,{notes:event.currentTarget.value},environment())}/></label></div>
  </section>;
}
