export function Icon({
  name,
  className = "",
  ...props
}: { name: string; className?: string } & React.HTMLAttributes<HTMLElement>) {
  return (
    <i
      aria-hidden="true"
      className={`codicon codicon-${name} ${className}`}
      {...props}
    />
  );
}
