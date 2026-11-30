const steps = [
  "M0 25 H13 V9 H29 V25 H43 V9 H65 V25 H80 V9 H96 V25 H115 V9 H136 V25 H153 V9 H172 V25 H200",
  "M0 25 H30 V9 H77 V25 H114 V9 H143 V25 H165 V9 H200",
];
export function Waveform({ variant = 0 }: { variant?: number }) {
  return <svg className="g3t-wave" viewBox="0 0 200 36" preserveAspectRatio="none" aria-hidden="true">
    <path d={steps[variant % 2]} fill="none" stroke="currentColor" strokeWidth="1.8" vectorEffect="non-scaling-stroke"/>
  </svg>;
}
