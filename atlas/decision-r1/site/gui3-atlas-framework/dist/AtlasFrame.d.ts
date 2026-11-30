import { type ReactNode } from "react";
export interface AtlasFrameProps {
    titlebar: ReactNode;
    activitybar: ReactNode;
    explorer?: ReactNode;
    editor: ReactNode;
    inspector?: ReactNode;
    statusbar: ReactNode;
    theme?: string;
    density?: string;
    className?: string;
    bodyClassName?: string;
    explorerOpen?: boolean;
    inspectorOpen?: boolean;
    children?: ReactNode;
}
export declare function AtlasFrame(props: AtlasFrameProps): import("react/jsx-runtime").JSX.Element;
