import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowRightLeft,
  ArrowUpRight,
  Compass,
  CornerDownRight,
  Lock,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  ATLAS_PLANES,
  getPlaneById,
  getZoneById,
  type AtlasPlaneId,
  type AtlasZone,
  type AtlasZoneId,
  type OccupantRole,
} from '../data/elevation';
import { HUNTERS } from '../data/hunters';
import { playElevationSfx } from '../lib/audio';
import type { InsightLevel } from '../lib/insight';
import { DURATIONS, EASES, gsap, prefersReducedMotion } from '../lib/motion';

export interface ElevationMapSectionProps {
  insight: InsightLevel;
  sfxEnabled: boolean;
  onSelectHunter: (hunterId: string, triggerEl: HTMLButtonElement) => void;
}

const SVG_W = 1000;
const SVG_H = 562.5;
const MIN_ZOOM = 1;
const MAX_ZOOM = 2.4;
const ZOOM_STEP = 0.35;
const FOCUS_MIN_ZOOM = 1.55;
const DRAG_THRESHOLD_PX = 5;

interface MapTransform {
  zoom: number;
  panX: number;
  panY: number;
}

interface PointerSample {
  x: number;
  y: number;
}

const INITIAL_TRANSFORM: MapTransform = { zoom: 1, panX: 0, panY: 0 };

function clampTransform(
  panX: number,
  panY: number,
  zoom: number,
  width: number,
  height: number
): MapTransform {
  const clampedZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
  if (width <= 0 || height <= 0) {
    return { zoom: clampedZoom, panX: 0, panY: 0 };
  }
  const minX = Math.min(0, width * (1 - clampedZoom));
  const minY = Math.min(0, height * (1 - clampedZoom));
  return {
    zoom: Number(clampedZoom.toFixed(4)),
    panX: Math.min(0, Math.max(minX, panX)),
    panY: Math.min(0, Math.max(minY, panY)),
  };
}

function buildCurvePath(
  from: AtlasZone,
  to: AtlasZone,
  curve = 0
): string {
  const x1 = (from.x / 100) * SVG_W;
  const y1 = (from.y / 100) * SVG_H;
  const x2 = (to.x / 100) * SVG_W;
  const y2 = (to.y / 100) * SVG_H;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = (x1 + x2) / 2 + nx * curve;
  const cy = (y1 + y2) / 2 + ny * curve;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function getLabelPlacementClasses(zone: AtlasZone): string {
  const vertical = zone.y > 72 ? 'bottom-[calc(100%+7px)]' : 'top-[calc(100%+7px)]';
  let horizontal = 'left-1/2 -translate-x-1/2';
  if (zone.x < 17) {
    horizontal = 'left-0 translate-x-[-10%]';
  } else if (zone.x > 83) {
    horizontal = 'right-0 translate-x-[10%]';
  }
  return `${vertical} ${horizontal}`;
}

function roleBadgeClasses(role: OccupantRole): string {
  if (role === 'Great One') {
    return 'border-[#790005]/75 bg-[#4A0404]/30 text-[#C25B5F]';
  }
  if (role === 'Boss') {
    return 'border-[#790005]/50 bg-[#4A0404]/15 text-[#E8E4DC]/90';
  }
  if (role === 'Hunter') {
    return 'border-white/25 bg-white/[0.04] text-[#E8E4DC]/85';
  }
  return 'border-[var(--border-hairline)] bg-black/50 text-[#8A8A8E]';
}

function LanternIcon({ active, greatOne }: { active: boolean; greatOne: boolean }) {
  const frameStroke = active ? '#E8E4DC' : greatOne ? '#C25B5F' : '#E8E4DC';
  const coreFill = active ? '#C25B5F' : greatOne ? '#790005' : '#8A8A8E';

  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="relative z-10 block shrink-0"
    >
      {/* Top ring & cap */}
      <line x1="8" y1="1.2" x2="8" y2="3.2" stroke={frameStroke} strokeWidth="1" />
      <path d="M5.2 4.2 H10.8" stroke={frameStroke} strokeWidth="1.2" />
      {/* Cage body */}
      <path
        d="M5.6 4.2 L4.8 11.4 H11.2 L10.4 4.2 Z"
        fill="#08080A"
        fillOpacity="0.88"
        stroke={frameStroke}
        strokeWidth="1"
      />
      {/* Warm/crimson flame core */}
      <polygon
        points="8,5.6 9.6,8.2 8,10.2 6.4,8.2"
        fill={coreFill}
      />
      <circle cx="8" cy="8.1" r="0.9" fill="#E8E4DC" opacity={active ? 0.95 : 0.65} />
      {/* Base plinth */}
      <path d="M4.5 11.8 H11.5 L12.2 13.4 H3.8 Z" fill={frameStroke} fillOpacity={active ? 0.95 : 0.72} />
    </svg>
  );
}

export function ElevationMapSection({
  insight,
  sfxEnabled,
  onSelectHunter,
}: ElevationMapSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const panelBodyRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<AtlasPlaneId, HTMLButtonElement | null>>>({});
  const hasMountedRef = useRef(false);

  const [activePlaneId, setActivePlaneId] = useState<AtlasPlaneId>(ATLAS_PLANES[0].id);
  const [activeZoneId, setActiveZoneId] = useState<AtlasZoneId>(ATLAS_PLANES[0].zones[0].id);
  const [hoveredZoneId, setHoveredZoneId] = useState<AtlasZoneId | null>(null);
  const [transform, setTransform] = useState<MapTransform>(INITIAL_TRANSFORM);
  const [isInteracting, setIsInteracting] = useState(false);

  const transformRef = useRef<MapTransform>(INITIAL_TRANSFORM);
  const sizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  const pointersRef = useRef<Map<number, PointerSample>>(new Map());
  const dragStartRef = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
    moved: boolean;
  } | null>(null);
  const didDragRef = useRef(false);
  const pinchStartRef = useRef<{
    distance: number;
    midX: number;
    midY: number;
    zoom: number;
    panX: number;
    panY: number;
  } | null>(null);

  const commitTransform = useCallback((next: MapTransform) => {
    transformRef.current = next;
    setTransform(next);
  }, []);

  const activePlaneIndex = ATLAS_PLANES.findIndex((p) => p.id === activePlaneId);
  const activePlane = getPlaneById(activePlaneId);
  const activeZoneIndex = activePlane.zones.findIndex((z) => z.id === activeZoneId);
  const activeZone = getZoneById(activePlaneId, activeZoneId);
  const resolvedZoneIndex = activeZoneIndex >= 0 ? activeZoneIndex : 0;

  const isInsight40Plus = insight >= 40;
  const isInsight99 = insight === 99;
  const isZoomed = transform.zoom > 1.01;
  const pinInverseScale = Number((1 / Math.pow(transform.zoom, 0.72)).toFixed(3));

  const zoneById = new Map<AtlasZoneId, AtlasZone>(
    activePlane.zones.map((zone) => [zone.id, zone])
  );

  const focusZoneOnMap = useCallback(
    (zone: AtlasZone, minZoom = FOCUS_MIN_ZOOM) => {
      const { width, height } = sizeRef.current;
      if (width <= 0 || height <= 0) return;
      const nextZoom = Math.min(MAX_ZOOM, Math.max(transformRef.current.zoom, minZoom));
      const targetX = (zone.x / 100) * width;
      const targetY = (zone.y / 100) * height;
      const rawPanX = width / 2 - targetX * nextZoom;
      const rawPanY = height / 2 - targetY * nextZoom;
      setIsInteracting(false);
      commitTransform(clampTransform(rawPanX, rawPanY, nextZoom, width, height));
    },
    [commitTransform]
  );

  const resetView = useCallback(() => {
    setIsInteracting(false);
    commitTransform(INITIAL_TRANSFORM);
  }, [commitTransform]);

  const zoomAtPoint = useCallback(
    (nextZoomRaw: number, fx: number, fy: number, smooth: boolean) => {
      const { width, height } = sizeRef.current;
      if (width <= 0 || height <= 0) return;
      const prev = transformRef.current;
      const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoomRaw));
      if (Math.abs(nextZoom - prev.zoom) < 0.0005) return;
      const ratio = nextZoom / prev.zoom;
      const rawPanX = fx - (fx - prev.panX) * ratio;
      const rawPanY = fy - (fy - prev.panY) * ratio;
      setIsInteracting(!smooth);
      commitTransform(clampTransform(rawPanX, rawPanY, nextZoom, width, height));
    },
    [commitTransform]
  );

  const handleZoomBy = useCallback(
    (delta: number) => {
      const { width, height } = sizeRef.current;
      const cx = width > 0 ? width / 2 : 0;
      const cy = height > 0 ? height / 2 : 0;
      zoomAtPoint(transformRef.current.zoom + delta, cx, cy, true);
    },
    [zoomAtPoint]
  );

  // Measure map viewport & re-clamp transform on resize
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      sizeRef.current = { width: rect.width, height: rect.height };
      const cur = transformRef.current;
      const clamped = clampTransform(cur.panX, cur.panY, cur.zoom, rect.width, rect.height);
      if (
        Math.abs(clamped.panX - cur.panX) > 0.25 ||
        Math.abs(clamped.panY - cur.panY) > 0.25 ||
        Math.abs(clamped.zoom - cur.zoom) > 0.001
      ) {
        commitTransform(clamped);
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [commitTransform]);

  // Native non-passive wheel listener to zoom smoothly around cursor without hijacking page scroll outside
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (event: WheelEvent) => {
      const rect = el.getBoundingClientRect();
      sizeRef.current = { width: rect.width, height: rect.height };
      const factor = event.deltaY < 0 ? 1.16 : 1 / 1.16;
      const curZoom = transformRef.current.zoom;
      const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, curZoom * factor));

      // Prevent Lenis/browser scroll while zooming inside the interactive map viewport
      event.preventDefault();
      event.stopPropagation();

      if (Math.abs(nextZoom - curZoom) < 0.0005) return;
      const fx = event.clientX - rect.left;
      const fy = event.clientY - rect.top;
      zoomAtPoint(nextZoom, fx, fy, false);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAtPoint]);

  // Global pointer tracking for smooth drag-to-pan and 2-finger pinch zoom
  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const pointers = pointersRef.current;
      if (!pointers.has(event.pointerId)) return;

      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      sizeRef.current = { width: rect.width, height: rect.height };

      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointers.size >= 2) {
        const [p1, p2] = Array.from(pointers.values());
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
        const midX = (p1.x + p2.x) / 2 - rect.left;
        const midY = (p1.y + p2.y) / 2 - rect.top;

        if (!pinchStartRef.current) {
          pinchStartRef.current = {
            distance: dist,
            midX,
            midY,
            zoom: transformRef.current.zoom,
            panX: transformRef.current.panX,
            panY: transformRef.current.panY,
          };
          didDragRef.current = true;
          return;
        }

        const start = pinchStartRef.current;
        const scaleRatio = dist / start.distance;
        const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, start.zoom * scaleRatio));
        const ratio = nextZoom / start.zoom;
        const rawPanX = midX - (start.midX - start.panX) * ratio;
        const rawPanY = midY - (start.midY - start.panY) * ratio;
        didDragRef.current = true;
        setIsInteracting(true);
        commitTransform(clampTransform(rawPanX, rawPanY, nextZoom, rect.width, rect.height));
        return;
      }

      const drag = dragStartRef.current;
      if (!drag) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;

      if (!drag.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
        drag.moved = true;
        didDragRef.current = true;
        setIsInteracting(true);
      }

      if (drag.moved && transformRef.current.zoom > 1.001) {
        const clamped = clampTransform(
          drag.panX + dx,
          drag.panY + dy,
          transformRef.current.zoom,
          rect.width,
          rect.height
        );
        commitTransform(clamped);
      }
    };

    const handlePointerEnd = (event: PointerEvent) => {
      const pointers = pointersRef.current;
      if (!pointers.has(event.pointerId)) return;
      pointers.delete(event.pointerId);

      if (pointers.size < 2) {
        pinchStartRef.current = null;
      }
      if (pointers.size === 0) {
        dragStartRef.current = null;
        setIsInteracting(false);
        if (didDragRef.current) {
          window.setTimeout(() => {
            didDragRef.current = false;
          }, 0);
        }
      } else if (pointers.size === 1) {
        const [remaining] = Array.from(pointers.values());
        dragStartRef.current = {
          x: remaining.x,
          y: remaining.y,
          panX: transformRef.current.panX,
          panY: transformRef.current.panY,
          moved: true,
        };
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, [commitTransform]);

  const handleViewportPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('[data-map-hud-control]')) return;

    const el = viewportRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      sizeRef.current = { width: rect.width, height: rect.height };
    }

    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointersRef.current.size === 1) {
      didDragRef.current = false;
      dragStartRef.current = {
        x: event.clientX,
        y: event.clientY,
        panX: transformRef.current.panX,
        panY: transformRef.current.panY,
        moved: false,
      };
    } else if (pointersRef.current.size === 2 && el) {
      const rect = el.getBoundingClientRect();
      const [p1, p2] = Array.from(pointersRef.current.values());
      pinchStartRef.current = {
        distance: Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1,
        midX: (p1.x + p2.x) / 2 - rect.left,
        midY: (p1.y + p2.y) / 2 - rect.top,
        zoom: transformRef.current.zoom,
        panX: transformRef.current.panX,
        panY: transformRef.current.panY,
      };
    }
  };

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

  // Subtle circ.inOut fade on plane or zone dossier text swap
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (prefersReducedMotion() || !panelBodyRef.current) return;

    gsap.killTweensOf(panelBodyRef.current);
    gsap.fromTo(
      panelBodyRef.current,
      { opacity: 0, y: 8 },
      {
        opacity: 1,
        y: 0,
        duration: DURATIONS.sm,
        ease: EASES.circInOut,
        clearProps: 'transform,opacity',
      }
    );
  }, [activePlaneId, activeZoneId]);

  const handleSelectPlane = (planeId: AtlasPlaneId, planeIndex: number) => {
    if (planeId === activePlaneId) return;
    const targetPlane = getPlaneById(planeId);
    setActivePlaneId(planeId);
    setActiveZoneId(targetPlane.zones[0].id);
    setHoveredZoneId(null);
    resetView();
    if (sfxEnabled) {
      playElevationSfx(planeIndex * 2);
    }
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const total = ATLAS_PLANES.length;
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % total;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + total) % total;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = total - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const nextPlane = ATLAS_PLANES[nextIndex];
    handleSelectPlane(nextPlane.id, nextIndex);
    tabRefs.current[nextPlane.id]?.focus();
  };

  const handleSelectZone = (zone: AtlasZone, zoneIndex: number, shouldFocus = true) => {
    setActiveZoneId(zone.id);
    if (shouldFocus) {
      focusZoneOnMap(zone);
    }
    if (sfxEnabled && zone.id !== activeZoneId) {
      playElevationSfx(zoneIndex);
    }
  };

  const handleJumpShortcut = (targetPlaneId: AtlasPlaneId, targetZoneId: AtlasZoneId) => {
    const targetPlane = getPlaneById(targetPlaneId);
    const targetIndex = targetPlane.zones.findIndex((z) => z.id === targetZoneId);
    const targetZone = getZoneById(targetPlaneId, targetZoneId);
    setActivePlaneId(targetPlaneId);
    setActiveZoneId(targetZoneId);
    setHoveredZoneId(null);
    focusZoneOnMap(targetZone);
    if (sfxEnabled) {
      playElevationSfx(targetIndex >= 0 ? targetIndex : 0);
    }
  };

  const gridColsClass =
    activePlane.zones.length === 8
      ? 'grid-cols-2 sm:grid-cols-4'
      : 'grid-cols-2 sm:grid-cols-5';

  const cursorClass = isInteracting
    ? 'cursor-grabbing'
    : isZoomed
      ? 'cursor-grab'
      : 'cursor-crosshair';

  return (
    <section
      ref={sectionRef}
      id="map"
      className="relative border-t border-[var(--border-hairline)] bg-[#000000] py-16 lg:py-24"
    >
      <div className="shell-container">
        {/* Section header */}
        <div
          data-reveal
          className="mb-8 flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 md:flex-row md:items-end"
        >
          <div>
            <p className="mb-2 text-[12px] uppercase tracking-[0.18em] text-[#8A8A8E]">
              07 // Bloodborne World Atlas
            </p>
            <h2
              className="font-[var(--font-display)] uppercase tracking-[0.06em] text-[#E8E4DC]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', lineHeight: 1.05 }}
            >
              Yharnam Lore Atlas
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[12px] uppercase tracking-[0.14em] text-[#8A8A8E]">
            <span className="inline-flex items-center gap-1.5">
              <Compass size={13} strokeWidth={1.5} aria-hidden="true" className="text-[#C25B5F]" />
              <span>{activeZone.name}</span>
            </span>
            {insight === 40 && (
              <span className="border border-[#C25B5F]/65 bg-white/[0.03] px-2 py-0.5 text-[11px] text-[#E8E4DC]/90">
                Insight 40 // Ley-Lines
              </span>
            )}
            {isInsight99 && (
              <span className="border border-[#790005] bg-[#4A0404]/25 px-2 py-0.5 text-[11px] text-[#C25B5F]">
                Insight 99 // Eldritch Sight
              </span>
            )}
          </div>
        </div>

        {/* 3-Plane Switcher Tabs (WAI-ARIA tablist) */}
        <div
          data-reveal
          role="tablist"
          aria-label="Bloodborne world map planes"
          className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {ATLAS_PLANES.map((plane, idx) => {
            const isSelected = plane.id === activePlaneId;
            return (
              <button
                key={plane.id}
                ref={(el) => {
                  tabRefs.current[plane.id] = el;
                }}
                id={`atlas-tab-${plane.id}`}
                type="button"
                role="tab"
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                aria-controls={`atlas-panel-${plane.id}`}
                data-atlas-plane-tab={plane.id}
                onClick={() => handleSelectPlane(plane.id, idx)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`flex min-w-0 items-center justify-between gap-2 border px-4 py-3 text-left transition-colors duration-[250ms] ${
                  isSelected
                    ? 'border-[#790005] bg-[#4A0404]/25 text-[#E8E4DC]'
                    : 'border-[var(--border-hairline)] bg-[#0A0A0C] text-[#8A8A8E] hover:border-white/25 hover:text-[#E8E4DC]'
                }`}
              >
                <span className="min-w-0 truncate font-[var(--font-display)] text-[0.9rem] uppercase tracking-[0.06em]">
                  {plane.name}
                </span>
                <span
                  className={`shrink-0 text-[10.5px] uppercase tracking-[0.12em] tabular-nums ${
                    isSelected ? 'text-[#C25B5F]' : 'text-[#8A8A8E]'
                  }`}
                >
                  {plane.rangeLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* 12-col Game Map Grid */}
        <div
          id={`atlas-panel-${activePlane.id}`}
          role="tabpanel"
          aria-labelledby={`atlas-tab-${activePlane.id}`}
          data-atlas-active-plane={activePlane.id}
          className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-start"
        >
          {/* Left 8 cols: Interactive 2D Pan/Zoom World Map + Lantern Index */}
          <div data-reveal className="flex flex-col gap-2.5 lg:col-span-8">
            <div
              ref={viewportRef}
              data-map-viewport
              data-lenis-prevent
              data-insight-99={isInsight99 ? 'true' : 'false'}
              onPointerDown={handleViewportPointerDown}
              onDoubleClick={(e) => {
                const target = e.target as HTMLElement | null;
                if (target?.closest('[data-map-hud-control]') || target?.closest('[data-map-pin]')) {
                  return;
                }
                const rect = e.currentTarget.getBoundingClientRect();
                sizeRef.current = { width: rect.width, height: rect.height };
                if (transformRef.current.zoom > 1.25) {
                  resetView();
                } else {
                  zoomAtPoint(1.85, e.clientX - rect.left, e.clientY - rect.top, true);
                }
              }}
              className={`relative aspect-video w-full overflow-hidden border bg-[#050506] select-none touch-none transition-colors duration-[300ms] ${cursorClass} ${
                isInsight99 ? 'border-[#790005]/75' : 'border-[var(--border-hairline)]'
              }`}
            >
              {/* 4px corner reticle ticks */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-30 h-2.5 w-2.5 border-l border-t border-[var(--border-reticle)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 z-30 h-2.5 w-2.5 border-r border-t border-[var(--border-reticle)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 z-30 h-2.5 w-2.5 border-b border-l border-[var(--border-reticle)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 z-30 h-2.5 w-2.5 border-b border-r border-[var(--border-reticle)]"
              />

              {/* Transformed pan/zoom world surface */}
              <div
                data-map-canvas
                className="absolute inset-0 h-full w-full will-change-transform"
                style={{
                  transformOrigin: '0 0',
                  transform: `translate3d(${transform.panX}px, ${transform.panY}px, 0) scale(${transform.zoom})`,
                  transition:
                    isInteracting || prefersReducedMotion()
                      ? 'none'
                      : 'transform 360ms var(--ease-circ-io)',
                }}
              >
                {/* Illustrated 2D plane map */}
                <img
                  src={activePlane.mapImage}
                  alt={activePlane.mapAlt}
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  width={2000}
                  height={1125}
                  className="pointer-events-none block h-full w-full select-none object-fill"
                  style={{
                    filter: isInsight99
                      ? 'contrast(1.1) brightness(0.9) saturate(1.14)'
                      : isInsight40Plus
                        ? 'contrast(1.06) brightness(0.92) saturate(1.06)'
                        : 'contrast(1.04) brightness(0.95)',
                  }}
                />

                {/* Subtle edge vignette to anchor HUD legibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse 80% 78% at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.48) 100%)',
                  }}
                />

                {/* SVG Route Paths, Insight 40+ Ley-Lines & Insight 99 Eldritch Rings */}
                <svg
                  data-map-svg
                  viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                  preserveAspectRatio="none"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  {/* Insight 40+ occult crimson ley-lines */}
                  {isInsight40Plus && (
                    <g data-atlas-ley-lines>
                      {activePlane.leyLines.map((line) => {
                        const from = zoneById.get(line.from);
                        const to = zoneById.get(line.to);
                        if (!from || !to) return null;
                        const x1 = (from.x / 100) * SVG_W;
                        const y1 = (from.y / 100) * SVG_H;
                        const x2 = (to.x / 100) * SVG_W;
                        const y2 = (to.y / 100) * SVG_H;
                        return (
                          <g key={`ley-${line.from}-${line.to}`}>
                            <line
                              x1={x1}
                              y1={y1}
                              x2={x2}
                              y2={y2}
                              stroke="#790005"
                              strokeOpacity={isInsight99 ? 0.55 : 0.38}
                              strokeWidth="3.5"
                            />
                            <line
                              x1={x1}
                              y1={y1}
                              x2={x2}
                              y2={y2}
                              stroke="#C25B5F"
                              strokeOpacity={isInsight99 ? 0.9 : 0.72}
                              strokeWidth="1.25"
                              strokeDasharray="10 6"
                              className="map-leyline-flow"
                            />
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {/* Dashed travel routes connecting linked locations */}
                  <g data-atlas-routes>
                    {activePlane.routes.map((route) => {
                      const from = zoneById.get(route.from);
                      const to = zoneById.get(route.to);
                      if (!from || !to) return null;
                      const isConnected =
                        route.from === activeZoneId || route.to === activeZoneId;
                      const d = buildCurvePath(from, to, route.curve ?? 0);
                      return (
                        <g key={`${route.from}-${route.to}`}>
                          <path
                            d={d}
                            stroke="rgba(0,0,0,0.82)"
                            strokeWidth={isConnected ? '3.4' : '2.6'}
                            strokeLinecap="square"
                          />
                          <path
                            d={d}
                            stroke={
                              isConnected
                                ? '#C25B5F'
                                : 'rgba(232,228,220,0.48)'
                            }
                            strokeWidth={isConnected ? '1.6' : '1.15'}
                            strokeDasharray="6 5"
                          />
                        </g>
                      );
                    })}
                  </g>

                  {/* Insight 99 eldritch rings around Great One locations */}
                  {isInsight99 && (
                    <g data-atlas-eldritch-rings>
                      {activePlane.zones
                        .filter((z) => z.isGreatOneSite)
                        .map((zone) => {
                          const cx = (zone.x / 100) * SVG_W;
                          const cy = (zone.y / 100) * SVG_H;
                          return (
                            <g key={`eldritch-${zone.id}`}>
                              <circle
                                cx={cx}
                                cy={cy}
                                r="54"
                                stroke="#790005"
                                strokeOpacity="0.65"
                                strokeWidth="1.2"
                                strokeDasharray="4 6"
                                className="map-eldritch-ring"
                              />
                              <circle
                                cx={cx}
                                cy={cy}
                                r="39"
                                stroke="#C25B5F"
                                strokeOpacity="0.68"
                                strokeWidth="1"
                                strokeDasharray="12 5 2 5"
                                className="map-eldritch-ring-rev"
                              />
                              <circle
                                cx={cx}
                                cy={cy}
                                r="27"
                                fill="rgba(74,4,4,0.16)"
                                stroke="rgba(194,91,95,0.45)"
                                strokeWidth="0.9"
                              />
                            </g>
                          );
                        })}
                    </g>
                  )}
                </svg>

                {/* Clickable Hunter's Lantern Pins */}
                {activePlane.zones.map((zone, idx) => {
                  const isSelected = zone.id === activeZoneId;
                  const isHovered = zone.id === hoveredZoneId;
                  const showLabel = isSelected || isHovered;
                  const isGreatOneGlow = isInsight99 && Boolean(zone.isGreatOneSite);

                  return (
                    <button
                      key={zone.id}
                      type="button"
                      data-map-pin={zone.id}
                      aria-pressed={isSelected}
                      aria-label={`${zone.name}, ${zone.datum}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (didDragRef.current) return;
                        handleSelectZone(zone, idx, true);
                      }}
                      onMouseEnter={() => setHoveredZoneId(zone.id)}
                      onMouseLeave={() =>
                        setHoveredZoneId((prev) => (prev === zone.id ? null : prev))
                      }
                      onFocus={() => setHoveredZoneId(zone.id)}
                      onBlur={() =>
                        setHoveredZoneId((prev) => (prev === zone.id ? null : prev))
                      }
                      className={`group absolute flex h-[32px] w-[32px] cursor-pointer items-center justify-center focus:outline-none ${
                        isSelected ? 'z-20' : isHovered ? 'z-15' : 'z-10'
                      }`}
                      style={{
                        left: `${zone.x}%`,
                        top: `${zone.y}%`,
                        transform: `translate(-50%, -50%) scale(${pinInverseScale})`,
                      }}
                    >
                      {/* Active crimson pulse ring */}
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="map-lantern-pulse pointer-events-none absolute left-1/2 top-1/2 h-[30px] w-[30px] border border-[#C25B5F] bg-[#790005]/20"
                        />
                      )}

                      {/* Subtle crimson halo on Great One sites at Insight 99 */}
                      {isGreatOneGlow && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-[-4px] border border-[#790005]/70"
                        />
                      )}

                      {/* Sharp Gothic lantern reticle plate */}
                      <span
                        className={`relative flex h-[28px] w-[28px] items-center justify-center border transition-colors duration-[200ms] ${
                          isSelected
                            ? 'border-[#E8E4DC] bg-[#4A0404]/95'
                            : isHovered
                              ? 'border-[#C25B5F] bg-[#0A0A0C]/95'
                              : isGreatOneGlow
                                ? 'border-[#C25B5F]/80 bg-[#0A0A0C]/90'
                                : 'border-[#E8E4DC]/55 bg-[#050506]/85'
                        }`}
                      >
                        <LanternIcon active={isSelected} greatOne={isGreatOneGlow} />
                      </span>

                      {/* Active badge / hover tooltip */}
                      {showLabel && (
                        <span
                          data-map-pin-label={zone.id}
                          className={`pointer-events-none absolute z-30 whitespace-nowrap border px-2 py-1 text-[10px] uppercase tracking-[0.12em] ${getLabelPlacementClasses(zone)} ${
                            isSelected
                              ? 'border-[#790005] bg-[#0A0A0C]/95 text-[#E8E4DC]'
                              : 'border-[var(--border-reticle)] bg-[#050506]/92 text-[#E8E4DC]/95'
                          }`}
                        >
                          <span className="mr-1.5 text-[#C25B5F]">{zone.code}</span>
                          <span>{zone.shortName ?? zone.name}</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Game-HUD Overlay: Top-left plane stamp */}
              <div
                data-map-hud-control
                className="pointer-events-none absolute left-2 top-2 z-30 flex items-center gap-1.5 border border-[var(--border-hairline)] bg-[#050506]/85 px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-[#E8E4DC]/90 backdrop-blur-[2px] sm:left-3 sm:top-3 sm:px-2.5 sm:text-[11px]"
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-1.5 w-1.5 shrink-0 ${
                    isInsight99
                      ? 'bg-[#790005]'
                      : isInsight40Plus
                        ? 'bg-[#C25B5F]'
                        : 'bg-[#E8E4DC]/70'
                  }`}
                />
                <span>
                  {activePlane.plateCode}
                  <span className="hidden sm:inline"> // {activePlane.name}</span>
                </span>
              </div>

              {/* Game-HUD Overlay: Top-right zoom & coordinate readout */}
              <div
                data-map-hud-control
                className="pointer-events-none absolute right-2 top-2 z-30 flex items-center gap-2 border border-[var(--border-hairline)] bg-[#050506]/85 px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-[#8A8A8E] tabular-nums backdrop-blur-[2px] sm:right-3 sm:top-3 sm:px-2.5 sm:text-[11px]"
              >
                <span className="hidden sm:inline">
                  X:{String(Math.round(activeZone.x)).padStart(2, '0')} Y:
                  {String(Math.round(activeZone.y)).padStart(2, '0')}
                </span>
                <span className="hidden h-3 w-px bg-[var(--border-hairline)] sm:inline-block" />
                <span data-map-zoom-readout className="text-[#E8E4DC]">
                  {transform.zoom.toFixed(2)}×
                </span>
              </div>

              {/* Game-HUD Overlay: Bottom-left control hint */}
              <div
                data-map-hud-control
                className="pointer-events-none absolute bottom-2 left-2 z-30 hidden border border-[var(--border-hairline)] bg-[#050506]/80 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#8A8A8E] backdrop-blur-[2px] sm:bottom-3 sm:left-3 sm:flex"
              >
                Drag Pan · Scroll Zoom · Click Lantern
              </div>

              {/* Game-HUD Overlay: Bottom-right zoom & reset buttons */}
              <div
                data-map-hud-control
                className="absolute bottom-2 right-2 z-30 flex items-center gap-1 sm:bottom-3 sm:right-3"
              >
                <button
                  type="button"
                  data-map-zoom-in
                  aria-label="Zoom in map"
                  disabled={transform.zoom >= MAX_ZOOM - 0.01}
                  onClick={() => handleZoomBy(ZOOM_STEP)}
                  className="flex h-7 w-7 items-center justify-center border border-[var(--border-hairline)] bg-[#050506]/92 text-[#E8E4DC] transition-colors duration-[200ms] hover:border-[#790005] hover:bg-[#4A0404]/35 disabled:cursor-not-allowed disabled:text-[#E8E4DC]/30 sm:h-8 sm:w-8"
                >
                  <Plus size={13} strokeWidth={1.6} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-map-zoom-out
                  aria-label="Zoom out map"
                  disabled={transform.zoom <= MIN_ZOOM + 0.01}
                  onClick={() => handleZoomBy(-ZOOM_STEP)}
                  className="flex h-7 w-7 items-center justify-center border border-[var(--border-hairline)] bg-[#050506]/92 text-[#E8E4DC] transition-colors duration-[200ms] hover:border-[#790005] hover:bg-[#4A0404]/35 disabled:cursor-not-allowed disabled:text-[#E8E4DC]/30 sm:h-8 sm:w-8"
                >
                  <Minus size={13} strokeWidth={1.6} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-map-reset
                  onClick={resetView}
                  className="inline-flex h-7 items-center gap-1.5 border border-[var(--border-hairline)] bg-[#050506]/90 px-2 text-[10px] uppercase tracking-[0.12em] text-[#E8E4DC] transition-colors duration-[200ms] hover:border-[#790005] hover:bg-[#4A0404]/30 sm:h-8 sm:px-2.5"
                >
                  <RotateCcw size={11} strokeWidth={1.6} aria-hidden="true" />
                  <span>Reset View</span>
                </button>
              </div>
            </div>

            {/* Quick Hunter's Lantern Index Strip (accessible keyboard & mobile selector) */}
            <div
              role="group"
              aria-label={`Select lantern location in ${activePlane.name}`}
              className={`grid gap-1.5 ${gridColsClass}`}
            >
              {activePlane.zones.map((zone, idx) => {
                const isSelected = zone.id === activeZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    data-elevation-btn={zone.id}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectZone(zone, idx, true)}
                    onMouseEnter={() => setHoveredZoneId(zone.id)}
                    onMouseLeave={() =>
                      setHoveredZoneId((prev) => (prev === zone.id ? null : prev))
                    }
                    className={`flex min-w-0 flex-col items-start overflow-hidden border px-2.5 py-2 text-left transition-colors duration-[220ms] ${
                      isSelected
                        ? 'border-[#790005] bg-[#4A0404]/25 text-[#E8E4DC]'
                        : 'border-[var(--border-hairline)] bg-[#0A0A0C] text-[#8A8A8E] hover:border-white/25 hover:text-[#E8E4DC]'
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-1 text-[9.5px] uppercase tracking-[0.12em]">
                      <span className={isSelected ? 'text-[#C25B5F]' : 'text-[#8A8A8E]'}>
                        {zone.code}
                      </span>
                      <span className="tabular-nums">{zone.shortDatum}</span>
                    </span>
                    <span className="mt-1 w-full truncate text-[10.5px] uppercase tracking-[0.06em] text-[#E8E4DC]">
                      {zone.shortName ?? zone.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 4 cols: Lore & Character Dossier Panel */}
          <div
            data-reveal
            data-elevation-panel={activeZone.id}
            className="flex flex-col border border-[var(--border-hairline)] bg-[#0A0A0C] p-4 sm:p-5 lg:col-span-4"
          >
            <div ref={panelBodyRef} className="flex flex-1 flex-col">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--blood-text)]">
                {activePlane.code} · {activeZone.code} // {activeZone.datum}
              </p>
              <h3
                data-elevation-panel-title
                className="mt-1.5 font-[var(--font-display)] text-[1.4rem] uppercase tracking-[0.06em] text-[#E8E4DC] sm:text-[1.5rem]"
                style={{ lineHeight: 1.12 }}
              >
                {activeZone.name}
              </h3>
              <p className="mt-1 text-[11.5px] uppercase tracking-[0.12em] text-[#8A8A8E]">
                {activeZone.subtitle}
              </p>

              {/* Hairline zone metadata strip */}
              <dl className="mt-4 grid grid-cols-2 border-l border-t border-[var(--border-hairline)] text-[11.5px]">
                <div className="border-b border-r border-[var(--border-hairline)] bg-black/45 p-2.5">
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                    Coords //
                  </dt>
                  <dd className="mt-1 tabular-nums text-[#E8E4DC]">
                    {activeZone.x.toFixed(1)}, {activeZone.y.toFixed(1)}
                  </dd>
                </div>
                <div className="border-b border-r border-[var(--border-hairline)] bg-black/45 p-2.5">
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                    Access //
                  </dt>
                  <dd className="mt-1 text-[#E8E4DC]">{activeZone.accessNote}</dd>
                </div>
              </dl>

              {/* Survey prose */}
              <p className="mt-4 text-[13px] leading-[1.65] text-[#8A8A8E]">
                {activeZone.surveyNote}
              </p>

              {/* Insight 40+ veil marginalia */}
              {isInsight40Plus ? (
                <div
                  data-atlas-insight-40
                  className="mt-3.5 border-l-2 border-[#C25B5F]/75 bg-white/[0.025] px-3 py-2.5"
                >
                  <p className="text-[10.5px] uppercase tracking-[0.14em] text-[#C25B5F]">
                    Insight 40+ // Ley-Line Note
                  </p>
                  <p className="mt-1 text-[12.5px] leading-[1.6] text-[#E8E4DC]/88">
                    {activeZone.insight40Note}
                  </p>
                </div>
              ) : (
                <div
                  data-atlas-insight-40-locked
                  className="mt-3.5 flex items-center justify-between gap-2 border border-dashed border-[var(--border-hairline)] bg-black/35 px-3 py-2 text-[10px] uppercase tracking-[0.12em] text-[#8A8A8E]"
                >
                  <span>REQ // INSIGHT 40 — Redacted</span>
                  <span className="shrink-0 text-[#C25B5F]">Sealed</span>
                </div>
              )}

              {/* Insight 99 paleblood reading */}
              {isInsight99 ? (
                <div
                  data-elevation-insight-99
                  className="mt-2 border-l-2 border-[#790005] bg-[#4A0404]/15 px-3 py-2.5"
                >
                  <p className="text-[10.5px] uppercase tracking-[0.14em] text-[#C25B5F]">
                    Insight 99 // Eldritch Truth
                  </p>
                  <p className="mt-1 text-[12.5px] italic leading-[1.6] text-[#E8E4DC]/90">
                    {activeZone.insight99Note}
                  </p>
                </div>
              ) : (
                <div
                  data-elevation-insight-locked
                  className="mt-2 flex items-center justify-between gap-2 border border-dashed border-[var(--border-hairline)] bg-black/35 px-3 py-2 text-[10px] uppercase tracking-[0.12em] text-[#8A8A8E]"
                >
                  <span>REQ // INSIGHT 99 — Redacted</span>
                  <span className="shrink-0 text-[#C25B5F]">Sealed</span>
                </div>
              )}

              {/* Notable Figures & Linked Dossiers */}
              <div className="mt-4">
                <p className="mb-2 text-[10.5px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                  Notable Figures &amp; Dossiers
                </p>
                <div className="flex flex-col gap-1.5">
                  {activeZone.occupants.map((occ) => {
                    if (occ.minInsight && insight < occ.minInsight) {
                      return (
                        <div
                          key={`${occ.name}-locked`}
                          className="flex items-center justify-between gap-2 border border-dashed border-[var(--border-hairline)] bg-black/30 px-2.5 py-2 text-[10px] uppercase tracking-[0.12em] text-[#8A8A8E]"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Lock size={11} strokeWidth={1.5} aria-hidden="true" />
                            <span>[REDACTED // INSIGHT {occ.minInsight}+]</span>
                          </span>
                          <span className="shrink-0 text-[#C25B5F]">{occ.role}</span>
                        </div>
                      );
                    }

                    const hunter = occ.hunterId
                      ? HUNTERS.find((h) => h.id === occ.hunterId)
                      : undefined;

                    if (hunter) {
                      return (
                        <button
                          key={`${occ.name}-${hunter.id}`}
                          type="button"
                          data-linked-hunter={hunter.id}
                          onClick={(e) => onSelectHunter(hunter.id, e.currentTarget)}
                          className="group flex w-full items-center justify-between gap-2 border border-[var(--border-hairline)] bg-black/50 px-2.5 py-2 text-left transition-colors duration-[220ms] hover:border-[#790005] hover:bg-[#4A0404]/15"
                        >
                          <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-1.5 text-[11.5px] uppercase tracking-[0.09em] text-[#E8E4DC]">
                              <span className="truncate">
                                <span className="mr-1 text-[#8A8A8E]">{hunter.index} //</span>
                                {hunter.name}
                              </span>
                              <span
                                className={`border px-1 py-0.5 text-[9px] uppercase tracking-[0.08em] ${roleBadgeClasses(occ.role)}`}
                              >
                                {occ.role}
                              </span>
                            </p>
                            <p className="mt-0.5 truncate text-[10.5px] text-[#8A8A8E]">
                              {hunter.epithet}
                            </p>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] uppercase tracking-[0.1em] text-[#C25B5F] transition-transform duration-[220ms] group-hover:translate-x-0.5">
                            <span>Open</span>
                            <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
                          </span>
                        </button>
                      );
                    }

                    return (
                      <div
                        key={`${occ.name}-${occ.role}`}
                        className="flex items-center justify-between gap-2 border border-[var(--border-hairline)] bg-black/30 px-2.5 py-2 text-left"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[11px] uppercase tracking-[0.08em] text-[#E8E4DC]/90">
                            {occ.name}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-[#8A8A8E]">{occ.note}</p>
                        </div>
                        <span
                          className={`shrink-0 border px-1 py-0.5 text-[9px] uppercase tracking-[0.08em] ${roleBadgeClasses(occ.role)}`}
                        >
                          {occ.role}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Clickable Shortcut & Cross-Plane Portal Buttons */}
              <div className="mt-4">
                <p className="mb-2 text-[10.5px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                  Paths &amp; Cross-Plane Portals
                </p>
                <div className="flex flex-col gap-1.5">
                  {activeZone.shortcuts.map((shortcut) => {
                    const targetPlane = getPlaneById(shortcut.targetPlaneId);
                    const isCrossPlane = shortcut.kind === 'cross-plane';

                    if (shortcut.minInsight && insight < shortcut.minInsight) {
                      return (
                        <div
                          key={`${shortcut.targetPlaneId}-${shortcut.targetZoneId}-locked`}
                          className="flex items-center justify-between gap-2 border border-dashed border-[var(--border-hairline)] bg-black/30 px-2.5 py-2 text-[10px] uppercase tracking-[0.1em] text-[#8A8A8E]"
                        >
                          <span className="truncate">
                            REQ // INSIGHT {shortcut.minInsight}+ — {shortcut.via}
                          </span>
                          <span className="shrink-0 text-[#C25B5F]">Sealed</span>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={`${shortcut.targetPlaneId}-${shortcut.targetZoneId}`}
                        type="button"
                        data-atlas-shortcut={`${shortcut.targetPlaneId}:${shortcut.targetZoneId}`}
                        onClick={() =>
                          handleJumpShortcut(shortcut.targetPlaneId, shortcut.targetZoneId)
                        }
                        className="group flex w-full items-center justify-between gap-2 border border-[var(--border-hairline)] bg-black/45 px-2.5 py-2 text-left transition-colors duration-[220ms] hover:border-[#790005] hover:bg-[#4A0404]/15"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          {isCrossPlane ? (
                            <ArrowRightLeft
                              size={12}
                              strokeWidth={1.5}
                              aria-hidden="true"
                              className="shrink-0 text-[#C25B5F]"
                            />
                          ) : (
                            <CornerDownRight
                              size={12}
                              strokeWidth={1.5}
                              aria-hidden="true"
                              className="shrink-0 text-[#8A8A8E]"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-[11px] uppercase tracking-[0.08em] text-[#E8E4DC]">
                              {shortcut.label}
                            </p>
                            <p className="truncate text-[10px] text-[#8A8A8E]">{shortcut.via}</p>
                          </div>
                        </div>
                        {isCrossPlane ? (
                          <span className="shrink-0 border border-[#790005]/65 bg-[#4A0404]/25 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.08em] text-[#C25B5F]">
                            &rarr; {targetPlane.shortName}
                          </span>
                        ) : (
                          <span className="shrink-0 text-[9.5px] uppercase tracking-[0.1em] text-[#8A8A8E] group-hover:text-[#E8E4DC]">
                            Focus
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Archival footer strip */}
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-[10.5px] uppercase tracking-[0.14em] text-[#8A8A8E]">
                <span className="truncate whitespace-nowrap">
                  {activePlane.plateCode} ({activePlaneIndex + 1}/{ATLAS_PLANES.length})
                </span>
                <span className="shrink-0 whitespace-nowrap tabular-nums text-[#E8E4DC]/80">
                  Lantern {String(resolvedZoneIndex + 1).padStart(2, '0')} /{' '}
                  {String(activePlane.zones.length).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
