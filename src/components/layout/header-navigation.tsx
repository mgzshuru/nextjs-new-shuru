"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Search } from "lucide-react";
import { locales, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { HeaderMenuItem, StrapiTopBar } from "@/strapi/header";
import type { StrapiMagazineIssue } from "@/strapi/insights";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ModeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import MobileMenu from "@/components/layout/mobile-menu";
import TopBanner from "@/components/layout/top-banner";
import SearchOverlay from "@/components/layout/search-overlay";
import { ThemeLogo } from "@/components/layout/theme-logo";

type HeaderNavigationProps = {
  locale: Locale;
  items: HeaderMenuItem[];
  lightLogoUrl: string | null;
  darkLogoUrl: string | null;
  logoAlt: string;
  topBar: StrapiTopBar | null;
  showQuickLinks?: boolean;
  latestMagazine?: StrapiMagazineIssue | null;
  user?: { id: number; username: string; email: string } | null;
};

const localePathPattern = new RegExp(`^/(${locales.join("|")})(/|$)`);

const isExternalUrl = (value: string) =>
  value.startsWith("http://") ||
  value.startsWith("https://") ||
  value.startsWith("mailto:") ||
  value.startsWith("tel:");

const toLocaleAwareUrl = (url: string, locale: Locale) => {
  if (isExternalUrl(url) || url.startsWith("#")) {
    return url;
  }

  if (!url.startsWith("/")) {
    return `/${locale}/${url}`;
  }

  if (localePathPattern.test(url)) {
    return url;
  }

  return url === "/" ? `/${locale}` : `/${locale}${url}`;
};

const getLinkProps = (openInNewTab: boolean) =>
  openInNewTab
    ? {
      target: "_blank" as const,
      rel: "noopener noreferrer" as const,
    }
    : {};


// SHURU Assessment Center: shown in main + side menus (both locales).
// Injected in code so it appears even before a CMS menu entry exists;
// skipped if CMS already provides an /assessments item.
const assessmentNavItem = (locale: Locale): HeaderMenuItem => ({
  label: locale === "ar" ? "مركز التقييم" : "Assessment Center",
  url: "/assessments",
  openInNewTab: false,
  order: 999,
  onHeader: true,
  onSideBar: true,
  subItems: [],
});
const withAssessmentItem = (items: HeaderMenuItem[], locale: Locale) =>
  items.some((i) => i.url.replace(/^\/(ar|en)/, "") === "/assessments")
    ? items
    : [...items, assessmentNavItem(locale)];

export function HeaderNavigation({
  locale,
  items,
  lightLogoUrl,
  darkLogoUrl,
  logoAlt,
  topBar,
  showQuickLinks = true,
  latestMagazine,
  user = null,
}: HeaderNavigationProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [showBanner, setShowBanner] = useState(topBar?.isVisible ?? false);
  const pathname = usePathname();

  const headerItems = useMemo(
    () =>
      withAssessmentItem(items, locale)
        .filter((item) => item.onHeader)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [items, locale]
  );

  useEffect(() => {
    if (!isMenuOpen && !isSearchOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen, isSearchOpen]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        setIsSearchOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  useEffect(() => {
    let lastScrolled = window.scrollY > 0;
    const handleScroll = () => {
      const next = window.scrollY > 0;
      if (next !== lastScrolled) {
        lastScrolled = next;
        setIsScrolled(next);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as HTMLElement;

      if (!target.closest(".header-dropdown-item")) {
        setOpenDropdown(null);
      }
    };

    if (openDropdown !== null) {
      document.addEventListener("pointerdown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
    };
  }, [openDropdown]);

  const normalizePath = (value: string) => {
    const withoutQuery = value.split("?")[0].split("#")[0];
    if (withoutQuery.length > 1 && withoutQuery.endsWith("/")) {
      return withoutQuery.slice(0, -1);
    }
    return withoutQuery;
  };

  const isItemActive = (url: string) => {
    const target = normalizePath(toLocaleAwareUrl(url, locale));
    const current = normalizePath(pathname || `/${locale}`);

    if (target === `/${locale}`) {
      return current === target;
    }

    return current === target || current.startsWith(`${target}/`);
  };

  return (
    <>
      {showBanner && topBar?.message ? (
        <TopBanner
          message={topBar.message}
          linkUrl={toLocaleAwareUrl(topBar.linkUrl || `/${locale}/subscribe`, locale)}
          linkText={topBar.linkText || "Subscribe"}
          onDismiss={() => setShowBanner(false)}
        />
      ) : null}

      <div
        className="relative rounded-none border border-border bg-card px-2 sm:px-3 px-safe pt-1.5 sm:pt-2 pb-0 shadow-sm"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="grid min-h-[48px] sm:min-h-[50px] grid-cols-[minmax(0,1fr)_minmax(0,auto)_minmax(0,1fr)] items-center gap-1 sm:gap-2">
          <div className="flex items-center gap-0.5 sm:gap-2">
            <Button
              aria-label="Menu"
              variant="ghost"
              size="icon"
              className="h-12 w-12 md:h-9 md:w-9"
              onClick={() => setIsMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            <Button
              aria-label="Search"
              variant="ghost"
              size="icon"
              className="h-12 w-12 md:h-9 md:w-9"
              onClick={() => setIsSearchOpen((value) => !value)}
            >
              <Search className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex min-w-0 items-center justify-center pb-1 sm:pb-2" aria-label="Shuru logo">
            <Link href={`/${locale}`} className="inline-flex max-w-full items-center justify-center">
              <ThemeLogo
                lightLogoUrl={lightLogoUrl}
                darkLogoUrl={darkLogoUrl}
                alt={logoAlt}
                className="h-10 w-auto max-w-[44vw] object-contain sm:h-12 sm:max-w-[300px] lg:h-14 lg:max-w-[380px]"
                priority={true}
                width={800}
                height={250}
                sizes="(max-width: 640px) 240px, (max-width: 1024px) 400px, 600px"
                quality={100}
              />
            </Link>
          </div>

          <div className="flex items-center justify-end gap-0.5 sm:gap-2">
            <ModeToggle />
            <LocaleSwitcher currentLocale={locale} />
          </div>
        </div>

        <div
          className={cn(
            "border-t border-border/70 transition-all duration-300",
            isScrolled && !isHovered ? "md:max-h-0 md:opacity-0 md:overflow-hidden max-h-[200px] pt-1.5 sm:pt-2 opacity-100" : "max-h-[200px] pt-1.5 sm:pt-2 opacity-100"
          )}
        >
          {/* Scrollable nav strip — swipeable on mobile, centered on desktop */}
          <div className="overflow-x-auto scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none]">
            <ul className="flex flex-row items-end justify-start md:justify-center gap-x-0 sm:gap-x-1 text-xs sm:text-sm min-w-full px-4 md:px-0">
              {headerItems.map((item) => {
                const hasSubItems = item.subItems.length > 0;
                const isActive = isItemActive(item.url);

                return (
                  <li
                    key={`${item.label}-${item.url}`}
                    className={cn(
                      "header-dropdown-item relative border-b-2 transition-colors duration-300",
                      isActive ? "border-primary" : "border-transparent hover:border-primary"
                    )}
                    onMouseEnter={() => setOpenDropdown(item.label)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    {hasSubItems ? (
                      <button
                        className={cn(
                          "inline-flex min-h-10 items-center gap-0.5 px-2 sm:px-2.5 py-1 transition-colors whitespace-nowrap",
                          isActive ? "text-primary font-medium" : "text-foreground hover:text-primary"
                        )}
                        onClick={() => setOpenDropdown(openDropdown === item.label ? null : item.label)}
                      >
                        {item.label}
                        <ChevronDown
                          className={cn(
                            "h-3.5 w-3.5 transition-transform",
                            openDropdown === item.label ? "rotate-180" : "rotate-0"
                          )}
                        />
                      </button>
                    ) : (
                      <Link
                        href={toLocaleAwareUrl(item.url, locale)}
                        {...getLinkProps(item.openInNewTab)}
                        className={cn(
                          "inline-flex min-h-10 items-center px-2 sm:px-2.5 py-1 transition-colors whitespace-nowrap",
                          isActive ? "text-primary font-medium" : "text-foreground hover:text-primary"
                        )}
                      >
                        {item.label}
                      </Link>
                    )}

                    {hasSubItems ? (
                      <div
                        className={cn(
                          "absolute start-0 top-[calc(100%+0.4rem)] z-50 w-56 sm:w-64 sm:-translate-x-1/4 sm:rtl:translate-x-1/4 rounded-lg border border-border bg-popover/95 shadow-xl backdrop-blur transition-all duration-300",
                          openDropdown === item.label
                            ? "visible translate-y-0 opacity-100"
                            : "invisible -translate-y-1 opacity-0 pointer-events-none"
                        )}
                      >
                        <div className="py-2">
                          {item.subItems.map((subItem) => (
                            <Link
                              key={`${subItem.label}-${subItem.url}`}
                              href={toLocaleAwareUrl(subItem.url, locale)}
                              {...getLinkProps(subItem.openInNewTab)}
                              className="flex min-h-10 items-center px-4 py-2 text-sm text-foreground transition-colors hover:bg-accent hover:text-primary"
                              onClick={() => setOpenDropdown(null)}
                            >
                              {subItem.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      <MobileMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        locale={locale}
        items={items}
        latestMagazine={latestMagazine}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        locale={locale}
        items={items}
        showQuickLinks={showQuickLinks}
      />
    </>
  );
}