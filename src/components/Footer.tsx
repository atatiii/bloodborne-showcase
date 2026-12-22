export interface FooterProps {
  allCordsFound: boolean;
  onOpenEpilogue: (triggerEl: HTMLButtonElement) => void;
  onOpenFieldControls: (triggerEl: HTMLButtonElement) => void;
}

export function Footer({ allCordsFound, onOpenEpilogue, onOpenFieldControls }: FooterProps) {
  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[#0A0A0C]/50 py-12">
      <div className="shell-container">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="flex items-center gap-2 text-[12px] uppercase tracking-[0.18em] text-[#E8E4DC]">
              <span
                className="inline-block h-1.5 w-1.5 bg-[#790005]"
                aria-hidden="true"
              />
              <span>Yharnam // Archive</span>
            </p>
            <p className="mt-3 max-w-md text-[12px] leading-[1.65] text-[#8A8A8E]">
              Unofficial, non-commercial fan showcase built purely as a portfolio tribute. Not
              affiliated with, endorsed by, or connected to Sony Interactive Entertainment or
              FromSoftware, Inc. Bloodborne and all related trademarks belong to their respective
              owners.
            </p>
          </div>

          <div className="md:col-span-4 md:col-start-6">
            <p className="mb-3 text-[12px] uppercase tracking-[0.14em] text-[#E8E4DC]">
              Sections
            </p>
            <ul className="grid grid-cols-2 gap-y-2 text-[12px] uppercase tracking-[0.12em] text-[#8A8A8E]">
              <li>
                <a href="#hunt" className="transition-colors hover:text-[#E8E4DC]">
                  The Hunt
                </a>
              </li>
              <li>
                <a href="#lore" className="transition-colors hover:text-[#E8E4DC]">
                  Prologue
                </a>
              </li>
              <li>
                <a href="#hunters" className="transition-colors hover:text-[#E8E4DC]">
                  Hunters
                </a>
              </li>
              <li>
                <a href="#timeline" className="transition-colors hover:text-[#E8E4DC]">
                  Chronology
                </a>
              </li>
              <li>
                <a href="#metrics" className="transition-colors hover:text-[#E8E4DC]">
                  Metrics
                </a>
              </li>
              <li>
                <a href="#arsenal" className="transition-colors hover:text-[#E8E4DC]">
                  Arsenal
                </a>
              </li>
              <li>
                <a href="#runes" className="transition-colors hover:text-[#E8E4DC]">
                  Runes
                </a>
              </li>
              <li>
                <a href="#map" className="transition-colors hover:text-[#E8E4DC]">
                  Map
                </a>
              </li>
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-3 text-[12px] uppercase tracking-[0.12em] text-[#8A8A8E] md:col-span-3 md:items-end md:text-right">
            <span>Plates // Oil &amp; Archival Schematics</span>
            <div className="flex flex-col items-start gap-2 md:items-end">
              {allCordsFound && (
                <button
                  type="button"
                  data-epilogue-trigger
                  onClick={(e) => onOpenEpilogue(e.currentTarget)}
                  className="inline-flex items-center gap-2 border border-[#790005]/80 bg-[#4A0404]/20 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.12em] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005] hover:bg-[#4A0404]/35"
                >
                  <span
                    className="inline-block h-1.5 w-1.5 shrink-0 bg-[#C25B5F]"
                    aria-hidden="true"
                  />
                  <span>Third Cord // Archive Sealed</span>
                </button>
              )}
              <button
                type="button"
                data-field-controls-trigger
                onClick={(e) => onOpenFieldControls(e.currentTarget)}
                className="inline-flex items-center border border-[var(--border-hairline)] bg-black/50 px-2.5 py-1.5 text-[11px] uppercase tracking-[0.12em] text-[#8A8A8E] transition-colors duration-[250ms] hover:border-[#790005] hover:text-[#E8E4DC]"
              >
                Field Controls // ?
              </button>
              <span>Archival Tribute // v1.6.1</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
