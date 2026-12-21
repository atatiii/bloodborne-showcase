export function Footer() {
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
            </ul>
          </div>

          <div className="flex flex-col justify-between text-[12px] uppercase tracking-[0.12em] text-[#8A8A8E] md:col-span-3 md:items-end md:text-right">
            <span>Plates // Oil &amp; Archival Schematics</span>
            <span className="mt-2 md:mt-0">Archival Tribute // v1.3</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
