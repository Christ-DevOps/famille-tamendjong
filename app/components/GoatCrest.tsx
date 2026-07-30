type Props = {
  size?: number;
  className?: string;
  tone?: 'gold' | 'indigo' | 'cream' | 'white';
};

const COLORS = {
  gold: '#E8B40A',
  indigo: '#102b50',
  cream: '#f7f5ef',
  white: '#FFFFFF',
} as const;

/** Emblème Bamena — crest line-art, jamais cartoon. */
export default function GoatCrest({ size = 48, className, tone = 'gold' }: Props) {
  const s = COLORS[tone];
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="40" cy="40" r="37" stroke={s} strokeWidth="1.4" />
      <circle cx="40" cy="40" r="33" stroke={s} strokeWidth="0.55" opacity="0.4" />
      <path d="M28 34c-2.5-9-8-14.5-14-17 5 2.2 9.5 7.5 11.5 14.5" stroke={s} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M52 34c2.5-9 8-14.5 14-17-5 2.2-9.5 7.5-11.5 14.5" stroke={s} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M25 38c-3.5-.4-6.5 1-8 3.2 2.8-.4 5.5.3 7.5 1.4" stroke={s} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M55 38c3.5-.4 6.5 1 8 3.2-2.8-.4-5.5.3-7.5 1.4" stroke={s} strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M29 36c1.5-6 5.8-9.5 11-9.5s9.5 3.5 11 9.5c1.2 4.5.8 8.5-.6 12-1.8 4.5-5.2 7-10.4 7s-8.6-2.5-10.4-7c-1.4-3.5-1.8-7.5-.6-12z"
        stroke={s}
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path d="M40 29.5v5.5M36.5 32.5h7" stroke={s} strokeWidth="1.15" strokeLinecap="round" opacity="0.75" />
      <circle cx="34.5" cy="40" r="1.35" fill={s} />
      <circle cx="45.5" cy="40" r="1.35" fill={s} />
      <path d="M36.5 48.5c1.1 2 2.6 3 3.5 3s2.4-1 3.5-3" stroke={s} strokeWidth="1.35" strokeLinecap="round" />
      <path d="M40 44.5v3.2" stroke={s} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M40 52c-.5 3.2-1.4 5.4-2.6 7.2" stroke={s} strokeWidth="1.35" strokeLinecap="round" />
      <path d="M40 52c.5 2.4 1.2 4 2 5.4" stroke={s} strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}
