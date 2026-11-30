import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "../../../Icon";

export type Binding = HTMLAttributes<HTMLElement>;
export function EditorFrame({
  children,
  footer,
  rail = true,
}: {
  children: ReactNode;
  footer?: ReactNode;
  rail?: boolean;
}) {
  return (
    <section className="ws-zed">
      <header className="wz-header">
        <Icon name="code" />
        <b>signal-tools</b>
        <span>~/work/signal-tools</span>
      </header>
      <div className="wz-center">
        {rail && (
          <aside className="wz-tree">
            <strong>Project</strong>
            <small>⌄ signal-tools</small>
            <div>⌄ src</div>
            <div>　buffer.rs</div>
            <div>　main.rs</div>
            <div>　rate.rs</div>
            <small>　Cargo.toml</small>
          </aside>
        )}
        <div className="wz-surface">{children}</div>
      </div>
      <footer className="wz-foot">
        <span>
          <Icon name="git-branch" /> main
        </span>
        {footer || <span>Rust　 UTF-8</span>}
      </footer>
    </section>
  );
}
export const codeFiles: Record<string, string[]> = {
  "buffer.rs": [
    "use crate::rate::Rate;",
    "",
    "pub struct Window {",
    "    samples: Vec<f32>,",
    "    sample_rate: Rate,",
    "}",
    "",
    "impl Window {",
    "    pub fn len(&self) -> usize {",
    "        self.samples.len()",
    "    }",
    "}",
  ],
  "rate.rs": [
    "pub struct Rate(pub u32);",
    "",
    "impl Rate {",
    "    pub fn samples(&self) -> u32 {",
    "        self.0",
    "    }",
    "}",
  ],
  "main.rs": [
    "mod buffer;",
    "mod rate;",
    "",
    "fn main() {",
    "    let sample_rate = Rate(480);",
    "    start_stream();",
    "}",
  ],
};
export function CodeRows({
  lines,
  hit = false,
  offset = 1,
}: {
  lines: string[];
  hit?: boolean;
  offset?: number;
}) {
  return (
    <div className="wz-code">
      {lines.map((line, index) => (
        <div key={index}>
          <small>{index + offset}</small>
          <code>
            {hit
              ? line
                  .split(/(sample_rate)/)
                  .map((part, i) =>
                    part === "sample_rate" ? <mark key={i}>{part}</mark> : part,
                  )
              : line || " "}
          </code>
        </div>
      ))}
    </div>
  );
}
export function EditorFile({
  file,
  bindTab,
  bindEditor,
}: {
  file: string;
  bindTab?: Binding;
  bindEditor?: Binding;
}) {
  return (
    <div className="wz-file">
      <div className="wz-tabs" {...bindTab}>
        <b>
          <Icon name="file-code" /> {file}
        </b>
      </div>
      <div className="wz-filebody" {...bindEditor}>
        <CodeRows lines={codeFiles[file]} />
      </div>
    </div>
  );
}
