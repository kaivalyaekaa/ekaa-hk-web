import styles from "./Mandala.module.css";

type Variant = "gold" | "rose";

// Rotating petal mandala from the reference. 24 outer petals + 12 inner, two
// unique bezier paths (M0 -62 C 7 -73.9, 7 -85.8, 0 -96 ... for outer; the
// shorter one for inner), inside a -104 -104 208 208 viewBox. Rendered inside
// a `<span class="mandala ...">` wrapper that supplies the radial mask + 180s
// rotation. Variant swaps the stroke colour (gold on Hypnotherapy's hero,
// rose on the /programmes Path Two canvas).
export function Mandala({ variant = "rose" }: { variant?: Variant } = {}) {
  const stroke = variant === "gold" ? "#B8925A" : "#D36C67";
  const OUTER_PETAL = "M0 -62 C 7 -73.9, 7 -85.8, 0 -96 C -7 -85.8, -7 -73.9, 0 -62Z";
  const INNER_PETAL = "M0 -36 C 9 -45.1, 9 -54.2, 0 -62 C -9 -54.2, -9 -45.1, 0 -36Z";
  const outer: number[] = [];
  for (let a = 0; a < 360; a += 15) outer.push(a);
  const inner: number[] = [];
  for (let a = 0; a < 360; a += 30) inner.push(a);
  return (
    <svg className={styles.svg} viewBox="-104 -104 208 208" aria-hidden="true">
      <g fill="none" stroke={stroke} strokeWidth=".5">
        <circle r="100" />
        <circle r="96" strokeDasharray=".6 3.2" />
        {outer.map((a) => (
          <path key={`o-${a}`} transform={`rotate(${a})`} d={OUTER_PETAL} />
        ))}
        {inner.map((a) => (
          <path key={`i-${a}`} transform={`rotate(${a})`} d={INNER_PETAL} />
        ))}
      </g>
    </svg>
  );
}

// Wrapper that pins the mandala into its parent, applies the radial mask and
// the 180s rotation. Use `position: absolute` on the outer <span> via inline
// style (callers pass left/top/width/height). The `fd17` reveal class still
// controls when the whole block fades in, like it does on /programmes.
export function MandalaBackdrop({
  variant,
  style,
  className,
  revealClass,
}: {
  variant?: Variant;
  style?: React.CSSProperties;
  className?: string;
  revealClass?: string;
}) {
  const cls = [styles.wrap, className, revealClass].filter(Boolean).join(" ");
  return (
    <span aria-hidden="true" className={cls} style={style}>
      <Mandala variant={variant} />
    </span>
  );
}
