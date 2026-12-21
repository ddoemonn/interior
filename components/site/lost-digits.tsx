import type { CSSProperties } from "react";


const DIGITS = Array.from({ length: 30 }, (_, i) => i % 10);

const SLOTS = [
  { to: 4, from: 7 },
  { to: 0, from: 2 },
  { to: 4, from: 9 },
];

export function LostDigits() {
  return (
    <span role="img" aria-label="404" className="lost-digits inline-flex text-[clamp(96px,22vw,184px)] font-medium leading-none tracking-[-0.06em] text-ink tabular-nums">
      {SLOTS.map((slot, i) => (
        <span key={i} aria-hidden className="lost-slot">
          <span
            className="lost-reel"
            style={{ "--from": `${-slot.from}em`, "--to": `${-(slot.to + 20)}em`, "--delay": `${i * 70}ms` } as CSSProperties}
          >
            {DIGITS.map((d, j) => (
              <span key={j} className="block h-[1em]">{d}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
