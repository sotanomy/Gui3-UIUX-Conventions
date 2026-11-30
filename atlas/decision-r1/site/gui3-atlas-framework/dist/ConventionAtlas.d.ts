import { type ReactNode } from "react";
export interface AtlasState {
    id: string;
    title: string;
    action: string;
    expected: string;
    focus: {
        before: string;
        after: string;
    };
    staticUrl: string;
}
export interface AtlasCase {
    id: string;
    title: string;
    group: string;
    convention: string;
    action?: string;
    expected: string;
    keyboard: string;
    source: string;
    render: (stateId?: string) => ReactNode;
    states?: readonly AtlasState[];
    references?: readonly {
        label: string;
        url: string;
    }[];
}
export interface ConventionAtlasProps {
    title: string;
    cases: readonly AtlasCase[];
    defaultCaseId?: string;
}
export declare function ConventionAtlas({ title, cases, defaultCaseId, }: ConventionAtlasProps): import("react/jsx-runtime").JSX.Element;
