import { useId, useRef, type ReactNode } from 'react';
import { attachSplit, type SplitOptions } from './split-controller.js';
import { useHostLayoutEffect } from './useHostLayoutEffect.js';
export type { ResizeCommand } from './split-controller.js';

export interface SplitPaneProps extends SplitOptions {
  readonly primaryLabel: string;
  readonly primary: ReactNode;
  readonly children: ReactNode;
}

export function SplitPane(props: SplitPaneProps) {
  const primaryId = useId();
  const root = useRef<HTMLDivElement>(null);
  const sash = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof attachSplit> | null>(null);
  const latest = useRef(props);
  useHostLayoutEffect(() => {
    latest.current = props;
    controller.current?.update(props);
  }, [props.size, props.minSize, props.maxSize, props.minSecondarySize, props.defaultSize, props.onCommand]);
  useHostLayoutEffect(() => {
    controller.current = attachSplit(root.current!, sash.current!, {...latest.current, storageKey: props.storageKey});
    return () => { controller.current?.dispose(); controller.current = null; };
  }, [props.storageKey]);

  return <div ref={root} className="g3-split">
    <div className="g3-split-primary" id={primaryId}>{props.primary}</div>
    <div ref={sash} className="g3-sash" role="separator" tabIndex={0}
      aria-label={props.primaryLabel} aria-orientation="vertical" aria-controls={primaryId}
      aria-valuenow={props.size ?? props.defaultSize ?? 0}/>
    <div className="g3-split-content">{props.children}</div>
  </div>;
}
