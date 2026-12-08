// The editor input behind a GUI3 EditorPane tab: one package specimen (`gui3://package/<slug>#<state>`).
export const GUI3_SCHEME = "gui3" as const;

export interface Gui3Resource { readonly slug: string; readonly state: string | null }

export function parseGui3Uri(uri: string): Gui3Resource | null {
  const match = /^gui3:\/\/package\/([a-z0-9-]+)(?:#([a-z0-9-]+))?$/.exec(uri);
  return match ? { slug: match[1], state: match[2] ?? null } : null;
}

export function formatGui3Uri(resource: Gui3Resource): string {
  return `${GUI3_SCHEME}://package/${resource.slug}${resource.state ? "#" + resource.state : ""}`;
}

export class Gui3EditorInput {
  static readonly typeId = "workbench.input.gui3";
  readonly typeId = Gui3EditorInput.typeId;
  constructor(readonly resource: Gui3Resource, private readonly title: string) {}
  get uri(): string { return formatGui3Uri(this.resource); }
  getName(): string { return this.title; }
  getDescription(): string | undefined { return this.resource.state ?? undefined; }
  /** Same package and state = same tab (Code-OSS EditorInput.matches). */
  matches(other: unknown): boolean {
    return other instanceof Gui3EditorInput && other.resource.slug === this.resource.slug && other.resource.state === this.resource.state;
  }
  /** Serializable state for editor restore across reloads. */
  serialize(): string { return JSON.stringify({ uri: this.uri, title: this.title }); }
  static deserialize(value: string): Gui3EditorInput | null {
    try {
      const { uri, title } = JSON.parse(value) as { uri: string; title: string };
      const resource = parseGui3Uri(uri);
      return resource ? new Gui3EditorInput(resource, title) : null;
    } catch { return null; }
  }
}
