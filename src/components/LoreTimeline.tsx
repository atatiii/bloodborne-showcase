import { TIMELINE_ENTRIES } from '../data/timeline';

export function LoreTimeline() {
  return (
    <section
      id="timeline"
      className="relative bg-[#000000] py-16 lg:py-24"
    >
      <div className="shell-container">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-[12px] uppercase tracking-[0.18em] text-[#8A8A8E]">
              03 // Chronology
            </p>
            <h2
              className="font-[var(--font-display)] uppercase tracking-[0.06em] text-[#E8E4DC]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', lineHeight: 1.05 }}
            >
              Chronicles of Yharnam
            </h2>
          </div>
          <span className="text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
            Five Historical Epochs
          </span>
        </div>

        {/* 9-column ledger rows (4 + 4 + 1 on desktop) */}
        <ol className="flex flex-col">
          {TIMELINE_ENTRIES.map((entry) => (
            <li
              key={entry.id}
              className="hairline-top-inset grid grid-cols-1 items-start gap-4 bg-[var(--bg-tint)] px-3 py-6 transition-colors duration-[250ms] hover:bg-white/[0.035] lg:grid-cols-9 lg:gap-3 lg:py-8"
            >
              {/* Cols 1-4: Index & Era title */}
              <div className="lg:col-start-1 lg:col-span-4">
                <div className="mb-2 flex items-center gap-3 text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                  <span className="text-[#790005]">{entry.index}</span>
                  <span>{entry.eraCode}</span>
                </div>
                <h3
                  className="font-[var(--font-display)] uppercase tracking-[0.05em] text-[#E8E4DC]"
                  style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2.25rem)', lineHeight: 1.06 }}
                >
                  {entry.title}
                </h3>
              </div>

              {/* Cols 5-8: Multi-sentence lore prose */}
              <div className="lg:col-start-5 lg:col-span-4">
                <p className="text-[13.5px] leading-[1.65] text-[#8A8A8E] md:text-[14px]">
                  {entry.summary}
                </p>
              </div>

              {/* Col 9: Location & record tag */}
              <div className="flex flex-row justify-between gap-2 text-[12px] uppercase tracking-[0.12em] lg:col-start-9 lg:col-span-1 lg:flex-col lg:items-end lg:text-right">
                <span className="text-[#E8E4DC]/80">{entry.location}</span>
                <span className="text-[#8A8A8E]/70">{entry.artifactTag}</span>
              </div>
            </li>
          ))}
        </ol>
        <div className="border-t border-[var(--border-hairline)]" aria-hidden="true" />
      </div>
    </section>
  );
}
