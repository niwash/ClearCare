// components/theme/accessibility-icon.tsx
// The accessibility figure: a person with arms out, as the universal symbol for accessibility. On
// the Display options button, in the header and in the round button on phones, and the Easier to
// read button it opens (CCARE-318, CCARE-356).
export function AccessibilityIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <circle cx="12" cy="4.5" r="1.75" />
      <path d="M5 8.5l7 1.5 7-1.5M12 10v4.5M12 14.5l-3 6M12 14.5l3 6" />
    </svg>
  );
}
