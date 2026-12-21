import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Hunt', href: '#hunt' },
  { label: 'Lore', href: '#lore' },
  { label: 'Hunters', href: '#hunters' },
  { label: 'Timeline', href: '#timeline' },
  { label: 'Metrics', href: '#metrics' },
  { label: 'Arsenal', href: '#arsenal' },
] as const;

export function HeaderHUD() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--border-hairline)] bg-black/75 backdrop-blur-md">
      <div className="shell-container">
        <nav
          aria-label="Primary navigation"
          className="flex h-[37px] items-center justify-between gap-3 lg:grid lg:h-[39px] lg:grid-cols-3"
        >
          {/* Left desktop links */}
          <ul className="hidden items-center gap-4 lg:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-[12px] uppercase tracking-[0.1em] text-[#8A8A8E] transition-colors duration-[250ms] hover:text-[#E8E4DC]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Center wordmark (left on mobile) */}
          <div className="flex items-center justify-start lg:justify-center">
            <a
              href="#hunt"
              className="flex items-center gap-2 whitespace-nowrap text-[12px] uppercase tracking-[0.16em] text-[#E8E4DC]"
            >
              <span
                className="inline-block h-1.5 w-1.5 bg-[#790005]"
                aria-hidden="true"
              />
              <span>Yharnam // Archive</span>
            </a>
          </div>

          {/* Right HUD status + mobile trigger */}
          <div className="flex items-center justify-end gap-3">
            <span className="hidden text-[12px] uppercase tracking-[0.12em] text-[#8A8A8E] lg:inline">
              Blood Moon // 01
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-panel"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex h-7 w-7 items-center justify-center border border-[var(--border-hairline)] text-[#E8E4DC] transition-colors duration-[250ms] hover:border-[#790005] lg:hidden"
            >
              {menuOpen ? <X size={14} strokeWidth={1.5} /> : <Menu size={14} strokeWidth={1.5} />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile dropdown panel */}
      {menuOpen && (
        <div
          id="mobile-nav-panel"
          className="border-t border-[var(--border-hairline)] bg-[#0A0A0C] lg:hidden"
        >
          <div className="shell-container py-3">
            <ul className="grid grid-cols-2 gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="block border border-[var(--border-hairline)] bg-black/50 px-3 py-2.5 text-[12px] uppercase tracking-[0.12em] text-[#E8E4DC] transition-colors hover:border-[#790005]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[12px] uppercase tracking-[0.12em] text-[#8A8A8E]">
              Blood Moon // Unofficial Tribute
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
