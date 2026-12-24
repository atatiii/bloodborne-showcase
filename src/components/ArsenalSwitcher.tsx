import { useEffect, useRef, useState } from 'react';
import { TRICK_WEAPONS } from '../data/weapons';
import { playTransformSfx } from '../lib/audio';
import type { InsightLevel } from '../lib/insight';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';
import { WeaponSchematic } from './WeaponSchematic';

type WeaponForm = 'folded' | 'transformed';

export interface ArsenalSwitcherProps {
  insight: InsightLevel;
  isDrawerOpen?: boolean;
  sfxEnabled?: boolean;
}

export function ArsenalSwitcher({
  insight,
  isDrawerOpen = false,
  sfxEnabled = false,
}: ArsenalSwitcherProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const formReadoutRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef(false);
  const prevWeaponRef = useRef(0);
  const isInViewRef = useRef(false);
  const isDrawerOpenRef = useRef(isDrawerOpen);
  const sfxEnabledRef = useRef(sfxEnabled);

  useEffect(() => {
    isDrawerOpenRef.current = isDrawerOpen;
  }, [isDrawerOpen]);

  useEffect(() => {
    sfxEnabledRef.current = sfxEnabled;
  }, [sfxEnabled]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [form, setForm] = useState<WeaponForm>('folded');

  const activeWeapon = TRICK_WEAPONS[activeIndex];
  const activeForm = form === 'folded' ? activeWeapon.foldedForm : activeWeapon.transformedForm;

  // Scroll-in reveal
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-reveal]', {
        opacity: 0,
        y: 24,
        duration: DURATIONS.sm,
        stagger: 0.08,
        ease: EASES.circInOut,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  // Crisp custom1 (circ.inOut) transitions on weapon switch & form toggle
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      prevWeaponRef.current = activeIndex;
      return;
    }

    if (prefersReducedMotion()) {
      prevWeaponRef.current = activeIndex;
      return;
    }

    const weaponChanged = prevWeaponRef.current !== activeIndex;
    prevWeaponRef.current = activeIndex;

    if (weaponChanged && panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: DURATIONS.sm,
          ease: EASES.circInOut,
          clearProps: 'transform,opacity',
        }
      );
    } else if (!weaponChanged && formReadoutRef.current) {
      gsap.fromTo(
        formReadoutRef.current,
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: DURATIONS.sm,
          ease: EASES.circInOut,
          clearProps: 'transform,opacity',
        }
      );
    }
  }, [activeIndex, form]);

  const handleSelectWeapon = (index: number) => {
    setActiveIndex(index);
    setForm('folded');
  };

  const handleToggleForm = () => {
    setForm((prev) => {
      const next: WeaponForm = prev === 'folded' ? 'transformed' : 'folded';
      if (sfxEnabled) {
        playTransformSfx(next);
      }
      return next;
    });
  };

  // Track section visibility and allow L key (L1 transform) while in/focused on Arsenal
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        isInViewRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.25 }
    );
    observer.observe(section);

    const onKeyDown = (event: KeyboardEvent) => {
      if (isDrawerOpenRef.current) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.toLowerCase() !== 'l') return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const activeInside = Boolean(
        document.activeElement && section.contains(document.activeElement)
      );
      if (!activeInside && !isInViewRef.current) return;

      event.preventDefault();
      setForm((prev) => {
        const next: WeaponForm = prev === 'folded' ? 'transformed' : 'folded';
        if (sfxEnabledRef.current) {
          playTransformSfx(next);
        }
        return next;
      });
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      observer.disconnect();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="arsenal"
      className="relative bg-[#000000] py-16 lg:py-24"
    >
      <div className="shell-container">
        <div
          data-reveal
          className="mb-8 flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 md:flex-row md:items-end"
        >
          <div>
            <p className="mb-2 text-[12px] uppercase tracking-[0.18em] text-[#8A8A8E]">
              05 // Workshop Issue
            </p>
            <h2
              className="font-[var(--font-display)] uppercase tracking-[0.06em] text-[#E8E4DC]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', lineHeight: 1.05 }}
            >
              Starting Trick Weapons
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
            <span>Folded &amp; Transformed Forms</span>
            <span className="border border-[var(--border-hairline)] bg-[#0A0A0C] px-2 py-0.5 text-[11px] text-[#E8E4DC]/80">
              L1 // Press L
            </span>
          </div>
        </div>

        {/* WAI-ARIA tablist */}
        <div
          data-reveal
          role="tablist"
          aria-label="Starting trick weapons"
          className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {TRICK_WEAPONS.map((weapon, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={weapon.id}
                id={`tab-${weapon.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`panel-${weapon.id}`}
                onClick={() => handleSelectWeapon(idx)}
                className={`flex items-center justify-between border px-4 py-3 text-left transition-colors duration-[250ms] ${
                  isSelected
                    ? 'border-[#790005] bg-[#4A0404]/25 text-[#E8E4DC]'
                    : 'border-[var(--border-hairline)] bg-[#0A0A0C] text-[#8A8A8E] hover:border-white/25 hover:text-[#E8E4DC]'
                }`}
              >
                <span className="font-[var(--font-display)] text-[0.95rem] uppercase tracking-[0.08em]">
                  {weapon.name}
                </span>
                <span className="text-[12px] uppercase tracking-[0.14em]">
                  {weapon.code}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active weapon panel */}
        <div
          ref={panelRef}
          id={`panel-${activeWeapon.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeWeapon.id}`}
          data-reveal
          className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-start"
        >
          {/* Left 7 cols: Victorian Workshop Engineering Blueprint + form switch */}
          <div className="flex flex-col gap-3 lg:col-span-7">
            <WeaponSchematic
              weapon={activeWeapon.plateVariant}
              form={form}
              insight={insight}
              plateId={activeWeapon.plateId}
              title={activeWeapon.name}
              subtitle={`${activeForm.label} — ${activeForm.attackType}`}
              foldedImage={activeWeapon.foldedImage}
              trickedImage={activeWeapon.trickedImage}
              onToggleForm={handleToggleForm}
              standalone={true}
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-keyshortcuts="L"
                onClick={() => {
                  if (form !== 'folded') {
                    setForm('folded');
                    if (sfxEnabled) playTransformSfx('folded');
                  }
                }}
                aria-pressed={form === 'folded'}
                className={`border px-3 py-2.5 text-[12px] uppercase tracking-[0.14em] transition-colors duration-[250ms] ${
                  form === 'folded'
                    ? 'border-[#790005] bg-[#4A0404]/30 text-[#E8E4DC]'
                    : 'border-[var(--border-hairline)] bg-[#0A0A0C] text-[#8A8A8E] hover:text-[#E8E4DC]'
                }`}
              >
                Folded // {activeWeapon.foldedForm.label}
              </button>
              <button
                type="button"
                aria-keyshortcuts="L"
                onClick={() => {
                  if (form !== 'transformed') {
                    setForm('transformed');
                    if (sfxEnabled) playTransformSfx('transformed');
                  }
                }}
                aria-pressed={form === 'transformed'}
                className={`border px-3 py-2.5 text-[12px] uppercase tracking-[0.14em] transition-colors duration-[250ms] ${
                  form === 'transformed'
                    ? 'border-[#790005] bg-[#4A0404]/30 text-[#E8E4DC]'
                    : 'border-[var(--border-hairline)] bg-[#0A0A0C] text-[#8A8A8E] hover:text-[#E8E4DC]'
                }`}
              >
                Transformed // {activeWeapon.transformedForm.label}
              </button>
            </div>
          </div>

          {/* Right 5 cols: Spec ledger */}
          <div className="flex flex-col justify-between border border-[var(--border-hairline)] bg-[#0A0A0C] p-5 lg:col-span-5">
            <div>
              <p className="text-[12px] uppercase tracking-[0.14em] text-[var(--blood-text)]">
                {activeWeapon.category}
              </p>
              <h3 className="mt-1.5 font-[var(--font-display)] text-[1.75rem] uppercase tracking-[0.06em] text-[#E8E4DC]">
                {activeWeapon.name}
              </h3>
              <p className="mt-1 text-[12px] italic text-[#E8E4DC]/75">
                {activeWeapon.tagline}
              </p>
              <p className="mt-4 text-[13.5px] leading-[1.65] text-[#8A8A8E] md:text-[14px]">
                {activeWeapon.lore}
              </p>

              {/* Active form readout */}
              <div
                ref={formReadoutRef}
                className="mt-5 border border-[var(--border-hairline)] bg-[#111114] p-3"
              >
                <div className="flex items-center justify-between text-[12px] uppercase tracking-[0.12em]">
                  <span className="text-[#E8E4DC]">{activeForm.label}</span>
                  <span className="text-[#8A8A8E]">{activeForm.reach}</span>
                </div>
                <p className="mt-2 text-[13px] leading-[1.6] text-[#8A8A8E]">
                  {activeForm.notes}
                </p>
              </div>
            </div>

            {/* Scaling & base stats */}
            <div className="mt-6 grid grid-cols-5 border-l border-t border-[var(--border-hairline)] text-center text-[12px] uppercase tracking-[0.1em]">
              {[
                { k: 'STR', v: activeWeapon.scaling.strength },
                { k: 'SKL', v: activeWeapon.scaling.skill },
                { k: 'ARC', v: activeWeapon.scaling.arcane },
                { k: 'ATK', v: String(activeWeapon.basePhysical) },
                { k: 'RLY', v: activeWeapon.rallyPotential },
              ].map((cell) => (
                <div
                  key={cell.k}
                  className="border-b border-r border-[var(--border-hairline)] bg-black/50 px-1 py-2.5"
                >
                  <span className="block text-[11px] text-[#8A8A8E]">{cell.k}</span>
                  <span className="mt-1 block text-[#E8E4DC]">{cell.v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
