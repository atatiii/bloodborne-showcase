import { MediaPlate } from './MediaPlate';

export function LoreIntro() {
  return (
    <section
      id="lore"
      className="relative bg-[#000000] py-16 lg:py-24"
    >
      <div className="shell-container">
        {/* Vertical hairline stem echoing structural cadence */}
        <div className="mx-auto mb-8 flex flex-col items-center" aria-hidden="true">
          <span className="h-12 w-px bg-[var(--border-hairline)]" />
          <span className="mt-1 h-1.5 w-1.5 border border-[#790005]" />
        </div>

        {/* Centered editorial block */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="flex flex-col items-center text-center lg:col-start-4 lg:col-span-6">
            <p className="mb-3 text-[12px] uppercase tracking-[0.18em] text-[#8A8A8E]">
              01 // Archival Prologue
            </p>
            <h2
              className="font-[var(--font-display)] uppercase tracking-[0.06em] text-[#E8E4DC]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', lineHeight: 1.05 }}
            >
              Fear the Old Blood
            </h2>
            <p className="mt-6 text-[13.5px] leading-[1.65] text-[#E8E4DC]/85 md:text-[14px]">
              Carved into towering limestone cliffs above a blackened valley, the city of Yharnam
              rose upon a single miraculous discovery pulled from subterranean tombs. Pilgrims
              arrived seeking cures for incurable wasting fevers—only to trade one malady for a
              feral curse carried inside every sanctified vial.
            </p>
            <p className="mt-4 text-[13.5px] leading-[1.65] text-[#8A8A8E] md:text-[14px]">
              When the moon sinks low and hangs bruised over the Cathedral Ward, ordinary citizens
              bolt their doors against the baying streets while contracted hunters step from the
              Workshop to contain what the Healing Church could never confess.
            </p>
          </div>
        </div>

        {/* Two-plate visual diptych */}
        <div className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-2 lg:mt-16">
          <MediaPlate
            plateId="PLT-01"
            title="Cathedral Ward"
            subtitle="Spire Axis & Grand Steps"
            aspectRatio="16/9"
            tone="void"
          />
          <MediaPlate
            plateId="PLT-02"
            title="Hunter's Dream"
            subtitle="Workshop Terrace & Pale Flowers"
            aspectRatio="16/9"
            tone="blood"
          />
        </div>
      </div>
    </section>
  );
}
