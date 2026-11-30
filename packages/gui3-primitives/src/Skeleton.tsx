import {classes} from "./classes.js";

export interface SkeletonProps {
  readonly className?: string;
}
export function Skeleton({className}: SkeletonProps) {
  return <span aria-hidden="true" className={classes("gui3-skeleton", className)} />;
}
