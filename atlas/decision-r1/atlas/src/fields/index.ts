import type {Scenario} from '../scenario-types.js';
import {AccessMode, BufferRange, NativeReset, NativeSubmit, OffsetDraft} from './native-forms.js';
import {DependentPort, EntityDrafts, LiveReadback} from './dynamic-fields.js';
import {EmptyResults, LocalShortcut, ReadingQuality, ReadWithRetry, StaleResponse, StatusAction} from './feedback-states.js';
import './fields.css';

export const fieldScenarios:Scenario[] = [
  {
    id:'fields-native-submit',title:'Submit a capture session',group:'Fields',controls:['Input','Select','Button'],
    tags:['native form','required','keyboard'],
    task:'Choose External clock. Try saving a blank session, then type Bench and press Enter in Session name.',
    expected:'The empty field blocks submission. Enter saves Bench with the selected clock through the same form action.',
    Demo:NativeSubmit
  },
  {
    id:'fields-offset-draft',title:'Edit a signed offset',group:'Fields',controls:['Input','Button'],
    tags:['partial number','empty','zero','validation'],
    task:'Replace 2 with a minus sign and apply. Clear the field, then enter 0 and apply again.',
    expected:'A partial or blank edit can stay in the field. The applied offset stays at 2 ms until a valid submission changes it to 0 ms.',
    Demo:OffsetDraft
  },
  {
    id:'fields-buffer-range',title:'Allocate a sample buffer',group:'Fields',controls:['Input','Button'],
    tags:['native constraints','range','step','invalid'],
    task:'Try allocating 17 samples, then 8192, then 128.',
    expected:'Step and range errors keep the previous 64-sample allocation. The error identifies the constraint and 128 succeeds.',
    Demo:BufferRange
  },
  {
    id:'fields-live-readback',title:'Preserve a draft during readback',group:'Fields',controls:['Input','Button','Badge'],
    tags:['live update','dirty draft','cancel','commit'],
    task:'Type 80 into Threshold draft. Receive a sample and discard the draft. Then type 90 and apply.',
    expected:'The live threshold advances from 40 to 41 mV while the draft stays 80. Discard restores 41. Apply commits 90.',
    Demo:LiveReadback
  },
  {
    id:'fields-access-mode',title:'Submit a read-only identifier',group:'Fields',controls:['Input','Select','Button'],
    tags:['read only','disabled','copy','native form'],
    task:'Choose Read only and inspect the submitted fields. Repeat with Unavailable.',
    expected:'Read only keeps RX-0 focusable and includes it in the form. Unavailable disables the field, explains why and omits its value.',
    Demo:AccessMode
  },
  {
    id:'fields-dependent-port',title:'Change a bridge and its ports',group:'Fields',controls:['Select','Button'],
    tags:['dependent options','empty set','identity','availability'],
    task:'Switch bridges with Clock selected. Return to A, select RX, then switch to B. Choose Offline bridge last.',
    expected:'Clock survives the first switch. RX is unavailable on B, so the selection clears. An offline bridge has no ports and disables Connect.',
    Demo:DependentPort
  },
  {
    id:'fields-form-reset',title:'Reset an export draft',group:'Fields',controls:['Input','Select','Button'],
    tags:['uncontrolled','native reset','default value','commit'],
    task:'Set the file stem to bench, choose JSON and save. Reset the draft.',
    expected:'Reset restores capture and CSV through the native form. The last saved export still reads bench.json.',
    Demo:NativeReset
  },
  {
    id:'fields-entity-drafts',title:'Keep an alias with its channel',group:'Fields',controls:['Input','Select','Button'],
    tags:['stable ID','selection','draft','inspector'],
    task:'Edit the RX-0 alias to Lane zero. Switch to TX-0, then back to RX-0 and save the alias.',
    expected:'TX-0 keeps its Transmit alias. The RX-0 draft reappears on return. Only RX-0 receives the saved edit.',
    Demo:EntityDrafts
  },
  {
    id:'feedback-status-action',title:'Show monitor state beside its action',group:'Feedback',controls:['Badge','Button'],
    tags:['passive status','accessible name','keyboard'],
    task:'Click the Paused badge. Then activate Resume monitor with the keyboard.',
    expected:'The badge remains passive. The separate button starts monitoring and the status changes to Watching.',
    Demo:StatusAction
  },
  {
    id:'feedback-loading-retry',title:'Recover from a failed metadata read',group:'Feedback',controls:['Skeleton','Button'],
    tags:['busy','loading','error','retry','status'],
    task:'Read metadata and wait for the local source to fail. Retry the read.',
    expected:'Skeletons appear only while metadata is pending. A readable error offers a retry. The next read returns Trace CSV.',
    Demo:ReadWithRetry
  },
  {
    id:'feedback-empty-results',title:'Recover an empty fault list',group:'Feedback',controls:['Input','Button'],
    tags:['filter','empty state','status','recovery'],
    task:'Filter for Clock, then enter timeout. Clear the fault filter.',
    expected:'Clock finds one fault. Timeout shows an empty result and keeps the query available. Clearing restores all three records.',
    Demo:EmptyResults
  },
  {
    id:'feedback-stale-response',title:'Deliver probe readings out of order',group:'Feedback',controls:['Select','Button'],
    tags:['async data','stale response','stable ID','latest request'],
    task:'Request probe A, switch to B and request again. Deliver B first, then A.',
    expected:'B displays 37 mV. The late A response is identified as stale and cannot replace the selected probe’s reading.',
    Demo:StaleResponse
  },
  {
    id:'feedback-local-shortcut',title:'Save an annotation by shortcut',group:'Feedback',controls:['Input','Kbd','Button'],
    tags:['local shortcut','keyboard','commit','noninteractive hint'],
    task:'Type a new annotation. Press Ctrl+Enter in the field, then edit again and use Save annotation.',
    expected:'Both paths commit the same trimmed text. The key hint describes the editor’s shortcut. It adds no tab stop.',
    Demo:LocalShortcut
  },
  {
    id:'feedback-reading-quality',title:'Distinguish a stale sample',group:'Feedback',controls:['Badge','Button'],
    tags:['last known value','readback','stale','disabled action'],
    task:'Use 24 mV as the reference, disconnect the probe and reconnect. Apply the next fresh reading as the new reference.',
    expected:'Disconnect preserves 24 mV with a stale label. Use as reference is unavailable until a fresh 27 mV sample arrives.',
    Demo:ReadingQuality
  }
];
