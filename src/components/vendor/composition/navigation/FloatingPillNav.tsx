'use client';

import { useEffect, useId, useRef, useState, type FocusEvent, type HTMLAttributeAnchorTarget, type ReactNode } from 'react';
import { SkipLink } from '../../foundations/accessibility/SkipLink';
import { useNavigationScrollState } from '../../foundations/navigation/useNavigationScrollState';
import styles from './FloatingPillNav.module.css';

export type FloatingPillNavBrand =
  | {
      href: string;
      ariaLabel?: string;
      content: ReactNode;
      mark?: never;
      name?: never;
    }
  | {
      href: string;
      ariaLabel?: string;
      content?: never;
      mark?: ReactNode;
      name?: ReactNode;
    };

export interface FloatingPillNavItem {
  label: string;
  href: string;
  target?: HTMLAttributeAnchorTarget;
  rel?: string;
}

export interface FloatingPillNavTheme {
  enabled?: boolean;
  storageKey?: string;
  /** Optional adapter default; existing consumers keep system preference. */
  initialTheme?: 'light' | 'dark' | 'system';
  lightLabel?: string;
  darkLabel?: string;
}

export interface FloatingPillNavProps {
  brand: FloatingPillNavBrand;
  navItems: readonly FloatingPillNavItem[];
  primaryAction?: FloatingPillNavItem;
  utilities?: ReactNode;
  theme?: false | FloatingPillNavTheme;
  /** Set an explicit item href to control the active item; null clears it. */
  activeHref?: string | null;
  /** Tracks same-page hash targets from navItems when activeHref is omitted. */
  trackActiveSections?: boolean;
  skipLinkHref?: `#${string}`;
  skipLinkLabel?: ReactNode;
  ariaLabel?: string;
  menuLabel?: string;
  closeMenuLabel?: string;
  className?: string;
}

type SiteTheme = 'dark' | 'light';

const DEFAULT_THEME_STORAGE_KEY = 'breno-web-library-theme';
const MOBILE_QUERY = '(max-width: 64rem)';

function getInitialTheme(storageKey: string, initialTheme: 'light' | 'dark' | 'system' = 'system'): SiteTheme {
  if (typeof window === 'undefined') return 'dark';

  try {
    const savedTheme = window.localStorage.getItem(storageKey);
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
  } catch {
    // Storage can be unavailable in restricted browser contexts.
  }

  if (initialTheme !== 'system') return initialTheme;

  try {
    if (window.matchMedia?.('(prefers-color-scheme: light)').matches) return 'light';
  } catch {
    // Dark remains the fallback when media queries are unavailable.
  }

  return 'dark';
}

function getSamePageSectionId(href: string): string | null {
  if (typeof window === 'undefined' || !href.includes('#')) return null;

  try {
    const target = new URL(href, window.location.href);
    if (
      target.origin !== window.location.origin ||
      target.pathname !== window.location.pathname ||
      target.search !== window.location.search
    ) {
      return null;
    }

    return target.hash ? decodeURIComponent(target.hash.slice(1)) : null;
  } catch {
    return null;
  }
}

function withSafeRel(target?: string, rel?: string): string | undefined {
  if (target !== '_blank') return rel;
  return Array.from(new Set([...(rel?.split(/\s+/) ?? []), 'noopener', 'noreferrer']))
    .filter(Boolean)
    .join(' ');
}

function ThemeToggle({ theme, onToggle, lightLabel, darkLabel }: { theme: SiteTheme; onToggle: () => void; lightLabel?: string; darkLabel?: string }) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <button
      className={styles.themeToggle}
      type="button"
      data-theme-mode={theme}
      aria-label={nextTheme === 'light' ? (lightLabel ?? 'Mudar para o tema claro') : (darkLabel ?? 'Mudar para o tema escuro')}
      aria-pressed={theme === 'light'}
      onClick={onToggle}
    >
      <span className={styles.themeIcon} aria-hidden="true">
        <svg className={styles.moonIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" focusable="false">
          <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
        </svg>
        <svg className={styles.sunIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" focusable="false">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      </span>
    </button>
  );
}

function BrandContent({ brand }: { brand: FloatingPillNavBrand }) {
  if ('content' in brand && brand.content !== undefined) {
    return <span className={styles.brandContent}>{brand.content}</span>;
  }

  return (
    <>
      {brand.mark != null && <span className={styles.brandMark}>{brand.mark}</span>}
      {brand.name != null && <span className={styles.brandName}>{brand.name}</span>}
    </>
  );
}

export function FloatingPillNav({
  brand,
  navItems,
  primaryAction,
  utilities,
  theme,
  activeHref,
  trackActiveSections = true,
  skipLinkHref = '#main-content',
  skipLinkLabel = 'Pular para o conteúdo principal',
  ariaLabel = 'Navegação principal',
  menuLabel = 'Abrir menu',
  closeMenuLabel = 'Fechar menu',
  className,
}: FloatingPillNavProps) {
  const menuId = useId();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [observedActiveHref, setObservedActiveHref] = useState<string | null>(null);
  const themeEnabled = typeof theme === 'object' && theme.enabled === true;
  const themeStorageKey =
    typeof theme === 'object' && theme.storageKey ? theme.storageKey : DEFAULT_THEME_STORAGE_KEY;
  const initialTheme = typeof theme === 'object' ? theme.initialTheme ?? 'system' : 'system';
  const [currentTheme, setCurrentTheme] = useState<SiteTheme>('dark');
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const themeTransitionTimeoutRef = useRef<number | null>(null);
  const scrollState = useNavigationScrollState({ surfacedAt: 48, compactAt: 96 });
  const navigationHrefs = navItems.map((item) => item.href).join('\u0000');
  const currentActiveHref = activeHref !== undefined
    ? activeHref
    : trackActiveSections ? observedActiveHref : null;

  function closeMenu(returnFocus: boolean, afterNavigation = false) {
    setIsMenuOpen(false);
    if (!returnFocus) return;

    if (afterNavigation && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => menuButtonRef.current?.focus());
      return;
    }

    menuButtonRef.current?.focus();
  }

  function handleHeaderBlur(event: FocusEvent<HTMLElement>) {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
      setIsMenuOpen(false);
    }
  }

  useEffect(() => {
    if (!trackActiveSections) return;
    const targets = navItems.flatMap(item => {
      const id = getSamePageSectionId(item.href);
      const element = id ? document.getElementById(id) : null;
      return element ? [{ element, href: item.href }] : [];
    });
    if (!targets.length) return;

    let frame: number | null = null;
    function measureActiveSection() {
      frame = null;
      // Follow the section at the navigation's reading line, including short
      // sections and the gaps between links. No center-of-screen ratio bias.
      const readingLine = Math.min(window.innerHeight * 0.35, 112);
      let nextHref = targets[0].href;
      for (const target of targets) {
        if (target.element.getBoundingClientRect().top <= readingLine) nextHref = target.href;
      }
      setObservedActiveHref(current => current === nextHref ? current : nextHref);
    }
    function scheduleMeasure() {
      if (frame === null) frame = window.requestAnimationFrame(measureActiveSection);
    }
    scheduleMeasure();
    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure);
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleMeasure) : null;
    resize?.observe(document.body);
    return () => {
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
      resize?.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [navigationHrefs, trackActiveSections]);

  useEffect(() => {
    const railElement = navigationRef.current;
    const indicatorElement = indicatorRef.current;
    if (!railElement || !indicatorElement) return;
    const rail = railElement as HTMLElement;
    const indicator = indicatorElement as HTMLSpanElement;

    let frame: number | null = null;
    let disposed = false;

    function isMobileViewport() {
      try {
        return window.matchMedia?.(MOBILE_QUERY).matches ?? window.innerWidth <= 1024;
      } catch {
        return window.innerWidth <= 1024;
      }
    }

    function hideIndicator() {
      indicator.dataset.visible = 'false';
    }

    function measureIndicator() {
      if (!currentActiveHref || (isMobileViewport() && !isMenuOpen)) {
        hideIndicator();
        return;
      }

      const link = Array.from(rail.querySelectorAll<HTMLAnchorElement>('a[data-nav-item]'))
        .find((candidate) => candidate.getAttribute('href') === currentActiveHref);
      if (!link) {
        hideIndicator();
        return;
      }

      const railBounds = rail.getBoundingClientRect();
      const linkBounds = link.getBoundingClientRect();
      indicator.style.width = `${linkBounds.width}px`;
      indicator.style.height = `${linkBounds.height}px`;
      indicator.style.transform = `translate3d(${linkBounds.left - railBounds.left}px, ${linkBounds.top - railBounds.top}px, 0)`;
      indicator.dataset.visible = 'true';
    }

    function scheduleMeasure() {
      if (frame !== null) return;
      if (typeof window.requestAnimationFrame !== 'function') {
        measureIndicator();
        return;
      }
      frame = window.requestAnimationFrame(() => {
        frame = null;
        if (!disposed) measureIndicator();
      });
    }

    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(scheduleMeasure);
    resizeObserver?.observe(rail);
    rail.querySelectorAll('a[data-nav-item]').forEach((link) => resizeObserver?.observe(link));
    window.addEventListener('resize', scheduleMeasure);
    measureIndicator();

    const fontsReady = document.fonts?.ready;
    if (fontsReady) {
      void fontsReady.then(() => {
        if (!disposed) scheduleMeasure();
      });
    }

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [currentActiveHref, isMenuOpen, navigationHrefs]);

  useEffect(() => {
    if (!isMenuOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      closeMenu(true);
    }

    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isMenuOpen]);

  useEffect(() => {
    if (!themeEnabled) return;
    const resolvedTheme = getInitialTheme(themeStorageKey, initialTheme);
    setCurrentTheme(resolvedTheme);
    document.documentElement.dataset.theme = resolvedTheme;
  }, [themeEnabled, themeStorageKey, initialTheme]);

  useEffect(() => () => {
    if (themeTransitionTimeoutRef.current !== null) {
      window.clearTimeout(themeTransitionTimeoutRef.current);
    }
  }, []);

  function changeTheme() {
    const nextTheme: SiteTheme = currentTheme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    let reducedMotion = false;

    try {
      reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    } catch {
      // Theme changes still work when media queries are unavailable.
    }

    if (themeTransitionTimeoutRef.current !== null) {
      window.clearTimeout(themeTransitionTimeoutRef.current);
      themeTransitionTimeoutRef.current = null;
    }

    if (reducedMotion) delete root.dataset.themeTransitioning;
    else root.dataset.themeTransitioning = 'true';
    root.dataset.theme = nextTheme;
    setCurrentTheme(nextTheme);

    try {
      window.localStorage.setItem(themeStorageKey, nextTheme);
    } catch {
      // The selected theme remains active for this page when storage is unavailable.
    }

    if (!reducedMotion) {
      themeTransitionTimeoutRef.current = window.setTimeout(() => {
        delete root.dataset.themeTransitioning;
        themeTransitionTimeoutRef.current = null;
      }, 300);
    }
  }

  function renderLink(item: FloatingPillNavItem) {
    return (
      <a
        href={item.href}
        target={item.target}
        rel={withSafeRel(item.target, item.rel)}
        aria-current={currentActiveHref === item.href ? 'location' : undefined}
        data-nav-item
        className={styles.link}
        onClick={() => { if (isMenuOpen) closeMenu(true, true); }}
      >
        {item.label}
      </a>
    );
  }

  return (
    <header
      className={[styles.header, className].filter(Boolean).join(' ')}
      data-scrolled={scrollState.scrolled}
      data-open={isMenuOpen}
      onBlur={handleHeaderBlur}
    >
      <SkipLink href={skipLinkHref}>
        {skipLinkLabel}
      </SkipLink>
      <div className={styles.surface}>
        <a className={styles.brand} href={brand.href} aria-label={brand.ariaLabel}>
          <BrandContent brand={brand} />
        </a>

        <nav
          id={menuId}
          ref={navigationRef}
          className={styles.navigation}
          aria-label={ariaLabel}
          data-open={isMenuOpen}
          data-pill-nav-rail
        >
          <span
            ref={indicatorRef}
            className={styles.activeIndicator}
            data-nav-indicator
            data-visible="false"
            aria-hidden="true"
          />
          <div className={styles.navigationContent}>
            <ul className={styles.links}>
              {navItems.map((item) => <li key={item.href}>{renderLink(item)}</li>)}
            </ul>

            <div className={styles.actions}>
            {utilities}
            {themeEnabled && <ThemeToggle theme={currentTheme} onToggle={changeTheme} lightLabel={typeof theme === 'object' ? theme.lightLabel : undefined} darkLabel={typeof theme === 'object' ? theme.darkLabel : undefined}/>}
            {primaryAction && (
              <a
                href={primaryAction.href}
                target={primaryAction.target}
                rel={withSafeRel(primaryAction.target, primaryAction.rel)}
                className={styles.primaryAction}
                onClick={() => { if (isMenuOpen) closeMenu(true, true); }}
              >
                {primaryAction.label}
              </a>
            )}

            </div>
          </div>
        </nav>

        <button
          ref={menuButtonRef}
          className={styles.menuButton}
          type="button"
          aria-label={isMenuOpen ? closeMenuLabel : menuLabel}
          aria-expanded={isMenuOpen}
          aria-controls={menuId}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span className={styles.menuGlyph} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>
    </header>
  );
}
