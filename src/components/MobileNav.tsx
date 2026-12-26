"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bug, Heart, LogOut, UserRound, Send, MoreHorizontal, X, Snowflake } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { DONATE_LABEL, DONATE_URL } from "@/lib/support";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useExamGuard } from "@/context/ExamGuardContext";
import { canTutor, isEditor } from "@/lib/roles";
import { NAV, ADMIN_NAV, isNavActive, navFor, tutorNavFor } from "@/components/AppSidebar";
import { useHasTutor } from "@/hooks/useHasTutor";
import { TELEGRAM_CHANNEL_URL } from "@/lib/telegram";
import { useSnowSwitch } from "@/components/advent/SiteWinter";

type NavLink = (typeof NAV)[number];

/** Short names for the tab bar, where a tab is ~70px wide. */
const SHORT: Record<string, string> = {
  "/dashboard/topics": "НМТ",
  "/tutor/assignments": "Тести",
};

/** Up to four sections a phone user opens most; the rest go under «Ще». */
function primaryTabs(all: NavLink[], staff: boolean): NavLink[] {
  const pick = (hrefs: string[]) =>
    hrefs.map((h) => all.find((l) => l.href === h)).filter((l): l is NavLink => !!l);
  const tabs = staff
    ? pick(["/dashboard", "/tutor/students", "/tutor/calendar", "/tutor/boards"])
    : pick(["/dashboard", "/dashboard/tests", "/dashboard/topics", "/dashboard/homework"]);
  // A student without a teacher has no homework: show their progress instead.
  if (!staff && tabs.length < 4) tabs.push(...pick(["/dashboard/history"]).filter((l) => !tabs.includes(l)));
  return tabs.slice(0, 4);
}

/**
 * Phone navigation: a tab bar at the bottom (in thumb reach) with the main sections,
 * and «Ще» opening a sheet with everything else, the profile and sign-out.
 * Hidden while a test runs: it has its own navigation (and a bottom toolbar, globals.css). `onReportBug` opens the
 * bug-report dialog (owned by the app shell).
 */
export function MobileNav({ onReportBug }: { onReportBug: () => void }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const { userProfile, logOut } = useAuth();
  const hasTutor = useHasTutor();
  const { requestNav, requestAction, isGuarded } = useExamGuard();
  const snow = useSnowSwitch();
  const role = userProfile?.role;
  const staff = canTutor(role);

  const common = navFor(role, hasTutor);
  const tutor = staff ? tutorNavFor(role) : [];
  const admin = isEditor(role) ? ADMIN_NAV : [];
  const tabs = primaryTabs([...common, ...tutor], staff);
  const rest = (links: NavLink[]) => links.filter((l) => !tabs.includes(l));
  const onTab = tabs.some((t) => isNavActive(path, t.href, t.also));

  // Close the sheet on navigation (state adjusted during render, not in an effect).
  const [prevPath, setPrevPath] = useState(path);
  if (path !== prevPath) {
    setPrevPath(path);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    // The page underneath doesn't scroll while the sheet is open.
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  // A test in progress (exam or homework test): no tabs to tap away by accident.
  const testRunning = isGuarded && (path.startsWith("/dashboard/exam/") || path.startsWith("/dashboard/homework/"));

  function go(href: string) {
    setOpen(false);
    requestNav(href);
  }

  function handleLogout() {
    setOpen(false);
    requestAction(async () => {
      await logOut(); // reloads on /login
    });
  }

  if (testRunning) return null;

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-90 md:hidden" role="dialog" aria-modal="true" aria-label="Меню">
          <button
            aria-label="Закрити меню"
            className="absolute inset-0 bg-black/30 animate-in fade-in-0 duration-150"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-[18px] border-t border-glass-edge bg-popover px-3 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-glass-lg animate-in slide-in-from-bottom-6 fade-in-0 duration-200">
            <div className="flex items-center justify-between px-2 pb-1">
              <span className="mx-auto mt-1 h-1 w-10 rounded-full bg-foreground/15" aria-hidden />
            </div>
            <div className="flex items-center justify-between px-2 pb-2">
              <p className="font-heading text-lg font-bold">Меню</p>
              <button
                onClick={() => setOpen(false)}
                aria-label="Закрити меню"
                className="grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-glass-strong"
              >
                <X size={20} />
              </button>
            </div>

            <SheetSection links={rest(common)} path={path} onGo={go} />
            {tutor.length > 0 && <SheetSection title="Кабінет вчителя" links={rest(tutor)} path={path} onGo={go} />}
            {admin.length > 0 && <SheetSection title="Адмін" links={admin} path={path} onGo={go} />}

            <Divider />
            <SheetRow Icon={UserRound} label="Профіль" active={path === "/dashboard/profile"} onClick={() => go("/dashboard/profile")} />
            {staff && (
              <SheetRow
                Icon={Send}
                label="Канал для вчителів"
                href={TELEGRAM_CHANNEL_URL}
                iconClass="bg-[#2aabee] text-white"
                onClick={() => setOpen(false)}
              />
            )}
            {snow.available && (
              <SheetRow Icon={Snowflake} label={snow.on ? "Вимкнути сніг" : "Увімкнути сніг"} onClick={snow.toggle} />
            )}
            <SheetRow Icon={Heart} label={DONATE_LABEL} href={DONATE_URL} onClick={() => setOpen(false)} />
            <SheetRow
              Icon={Bug}
              label="Повідомити про помилку"
              onClick={() => {
                setOpen(false);
                onReportBug();
              }}
            />
            <SheetRow Icon={LogOut} label="Вийти" danger onClick={handleLogout} />
          </div>
        </div>
      )}

      <nav
        aria-label="Розділи"
        className="app-bottom-nav fixed inset-x-0 bottom-0 z-60 border-t border-glass-edge bg-background/90 backdrop-blur-xl md:hidden"
      >
        <ul className="mx-auto flex max-w-lg items-stretch px-1 pb-[env(safe-area-inset-bottom)]">
          {tabs.map(({ icon: Icon, href, label, also }) => {
            const active = isNavActive(path, href, also);
            return (
              <li key={href} className="flex-1">
                <button
                  onClick={() => go(href)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-15 w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors",
                    active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-7 w-12 place-items-center rounded-full transition-colors",
                      active && "bg-primary text-primary-foreground",
                    )}
                  >
                    <Icon size={18} />
                  </span>
                  {SHORT[href] ?? label}
                </button>
              </li>
            );
          })}
          <li className="flex-1">
            <button
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-haspopup="dialog"
              className={cn(
                "flex h-15 w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors",
                !onTab ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "grid h-7 w-12 place-items-center rounded-full transition-colors",
                  !onTab && "bg-primary text-primary-foreground",
                )}
              >
                <MoreHorizontal size={18} />
              </span>
              Ще
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}

function Divider() {
  return <div className="mx-3 my-1.5 h-px bg-foreground/10" />;
}

function SheetSection({
  title,
  links,
  path,
  onGo,
}: {
  title?: string;
  links: NavLink[];
  path: string;
  onGo: (href: string) => void;
}) {
  if (!links.length) return null;
  return (
    <>
      {title && (
        <>
          <Divider />
          <p className="px-4 pt-1 pb-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{title}</p>
        </>
      )}
      {links.map(({ icon, href, label, also }) => (
        <SheetRow key={href} Icon={icon} label={label} active={isNavActive(path, href, also)} onClick={() => onGo(href)} />
      ))}
    </>
  );
}

function SheetRow({
  Icon,
  label,
  active,
  danger,
  href,
  iconClass,
  onClick,
}: {
  Icon: LucideIcon;
  label: string;
  active?: boolean;
  danger?: boolean;
  href?: string;
  iconClass?: string;
  onClick: () => void;
}) {
  const cls = cn(
    "flex min-h-12 w-full items-center gap-3 rounded-[12px] px-3 text-left text-[15px] transition-colors",
    active
      ? "bg-primary text-primary-foreground font-semibold"
      : danger
        ? "text-muted-foreground hover:bg-destructive/8 hover:text-destructive"
        : "text-foreground hover:bg-glass-strong",
  );
  const icon = (
    <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", iconClass)}>
      <Icon size={18} />
    </span>
  );
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} className={cls}>
        {icon}
        {label}
      </a>
    );
  }
  return (
    <button onClick={onClick} className={cls}>
      {icon}
      {label}
    </button>
  );
}
