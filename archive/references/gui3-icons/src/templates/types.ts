export interface Gui3TemplateMetadata {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly icon: string;
  readonly summary: string;
  readonly mwgGuide: string;
  readonly mwgUrl: string;
  readonly ponytailRung: string;
}

export interface Gui3StateSpec {
  readonly id: string;
  readonly trigger: string;
  readonly acceptance: string;
}

export interface Gui3PartSpec {
  readonly id: string;
  readonly role: string;
  readonly icon: string;
  readonly grid: string;
  readonly keyboard: string;
  readonly description: string;
  readonly states: readonly string[];
}

export interface Gui3SpecimenProps {
  readonly stateId: string;
  readonly live: boolean;
  readonly activeGlyphSlug: string;
  readonly partId: (id: string) => string;
}

export interface Gui3Template {
  readonly metadata: Gui3TemplateMetadata;
  readonly states: readonly Gui3StateSpec[];
  readonly parts: readonly Gui3PartSpec[];
  readonly Specimen: (props: Gui3SpecimenProps) => import("react").ReactElement;
}
