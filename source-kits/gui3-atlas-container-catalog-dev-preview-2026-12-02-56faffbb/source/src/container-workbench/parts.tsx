import React from "react";
export function Icon({ name }: { name: string }) {
  return <i aria-hidden="true" className={"codicon codicon-" + name} />;
}
export function Readout({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="cw-readout">
      <span>{label}</span>
      <strong>{children}</strong>
    </div>
  );
}
export function LabToolbar({ children }: { children: React.ReactNode }) {
  return <div className="cw-lab-tools">{children}</div>;
}
