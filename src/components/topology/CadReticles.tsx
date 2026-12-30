/**
 * Technical CAD corner reticles placed with absolute positioning so hovering
 * adds razor-sharp precision framing with zero layout shift.
 */
export function CadReticles({ color }: { color: string }) {
  const cornerCls =
    'pointer-events-none absolute w-2.5 h-2.5 opacity-30 group-hover:opacity-100 transition-opacity duration-200';
  return (
    <>
      <span
        aria-hidden="true"
        className={`${cornerCls} top-2 start-2 border-t-2 border-s-2 rounded-tl-[3px]`}
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className={`${cornerCls} top-2 end-2 border-t-2 border-e-2 rounded-tr-[3px]`}
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className={`${cornerCls} bottom-2 start-2 border-b-2 border-s-2 rounded-bl-[3px]`}
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className={`${cornerCls} bottom-2 end-2 border-b-2 border-e-2 rounded-br-[3px]`}
        style={{ borderColor: color }}
      />
    </>
  );
}
