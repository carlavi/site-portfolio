import s from "./pipa-orb.module.css";

// PIPA's assistant avatar: a living orb in the brand palette. Pure CSS, so it
// works in server and client components; size comes from the className/style.
export function PipaOrb({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <span className={`${s.orb} ${className}`} style={style} aria-hidden>
      <span className={s.swirl} />
      <span className={s.counter} />
      <span className={s.light} />
      <span className={s.gloss} />
    </span>
  );
}
