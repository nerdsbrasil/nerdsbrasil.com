type StrokeProps = { className?: string };

export function BrushUnderline({ className }: StrokeProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 600 40"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M6 20.5c3.2-4.6 9.8-7.4 21-8.2 38-2.6 77-3.4 116-4.6 53-1.6 106-2.4 159-2.8 52-.4 104 .2 156 1.6 34 .9 68 2.2 101 4.4 15 1 24.6 2.9 29.5 6.1 3.6 2.4 3.4 5.3-.6 7.8-5.2 3.3-15.4 5.2-30.2 6.1-37 2.3-74 3.2-111 4-55 1.2-110 1.8-165 2-50 .2-100-.3-150-1.6-33-.8-66-2-98-3.9-13.8-.8-22.4-2.4-26.2-4.8-3-1.9-3.5-4-1.5-6.1Z"
      />
      <path
        fill="currentColor"
        opacity="0.55"
        d="M40 12.8c60-3.6 130-5.4 210-5.8 92-.4 180 1 262 4.2l-1 2.6c-84-2.2-170-3-258-2.4-74 .5-145 2-212 4.6Z"
      />
    </svg>
  );
}

export function HandArrow({ className }: StrokeProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 120"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M172 21c-6-8.6-19.4-13.6-37-13.8-24.6-.3-50.8 9.2-71 27.4C46 50 34.4 70.4 27.6 96.5"
        stroke="currentColor"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.8 76.6c5.8 7 11.4 14.4 16.4 22.4 1 1.6 2.6 1.6 3.8.2 7.4-8.2 15.6-15.4 24.8-21.4"
        stroke="currentColor"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
