"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ChevronDown, ChevronLeft, ChevronRight, Download, Plus, Share2, Ticket, Trash2 } from "lucide-react";
import { paymentsFileName, paymentsWorkbook } from "@/lib/payments-export";
import { saveFile, sharesFiles } from "@/lib/save-file";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { queryKeys } from "@/lib/queryKeys";
import { getTutorStudents } from "@/lib/tutor";
import { subscribeTutorGroups, type StudentGroup } from "@/lib/groups";
import { type Lesson, setLessonsPaid, setLessonsPrice, subscribeTutorLessons } from "@/lib/lessons";
import {
  type LessonPackage,
  type StudentBalance,
  computeBilling,
  deletePackage,
  lessonsWord,
  monthMoney,
  subscribeTutorPackages,
  uah,
} from "@/lib/payments";
import { MONTHS, addMonths, formatDayMonth } from "@/lib/calendar";
import { makeColorOf, type ColorOf } from "@/components/calendar/tutor/colors";
import { lastPriceFor } from "@/components/calendar/tutor/lesson-utils";
import { useNow } from "@/components/calendar/tutor/useNow";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { TextInput } from "@/components/ui/text-field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PackageDialog } from "./PackageDialog";

const card = "rounded-[18px] border border-border/50 bg-card";

/** Who owes what, packages, and the month's money — the tutor's payments in one place. */
export function TutorPayments() {
  const { user } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [packages, setPackages] = useState<LessonPackage[]>([]);
  const [groups, setGroups] = useState<StudentGroup[]>([]);
  useEffect(() => (user ? subscribeTutorLessons(user.uid, setLessons) : undefined), [user]);
  useEffect(() => (user ? subscribeTutorPackages(user.uid, setPackages) : undefined), [user]);
  useEffect(() => (user ? subscribeTutorGroups(user.uid, setGroups) : undefined), [user]);
  const { data: links = [] } = useQuery({
    queryKey: queryKeys.tutorStudents(user?.uid),
    queryFn: () => getTutorStudents(user!.uid),
    enabled: !!user,
  });
  const students = useMemo(() => links.map((s) => ({ studentId: s.studentId, studentName: s.studentName })), [links]);
  if (!user) return null;
  return <PaymentsView tutorId={user.uid} lessons={lessons} packages={packages} groups={groups} students={students} />;
}

export interface PaymentsViewProps {
  tutorId: string;
  lessons: Lesson[];
  packages: LessonPackage[];
  groups: StudentGroup[];
  students: { studentId: string; studentName: string }[];
}

export function PaymentsView({ tutorId, lessons, packages, groups, students }: PaymentsViewProps) {
  const now = useNow();
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [pkgFor, setPkgFor] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  // Same colours as the calendar and the students page.
  const colorOf = useMemo(
    () => makeColorOf([...students.map((s) => s.studentId), ...groups.map((g) => g.id)]),
    [students, groups],
  );

  const billing = useMemo(() => computeBilling(lessons, packages, students), [lessons, packages, students]);
  const money = useMemo(
    () =>
      monthMoney(
        lessons,
        packages,
        month.getTime(),
        addMonths(month, 1).getTime(),
        now,
        new Map([...billing.balances.values()].map((b) => [b.studentId, b.packageLeft])),
      ),
    [lessons, packages, month, now, billing],
  );

  const rows = useMemo(() => {
    const linked = new Set(students.map((s) => s.studentId));
    return [...billing.balances.values()]
      // Former students only while something is still open with them.
      .filter((b) => linked.has(b.studentId) || b.debt > 0 || b.packageLeft > 0)
      .sort(
        (a, b) =>
          b.debt - a.debt ||
          b.unpricedLessons.length - a.unpricedLessons.length ||
          a.studentName.localeCompare(b.studentName, "uk"),
      );
  }, [billing, students]);

  const debt = rows.reduce((n, b) => n + b.debt, 0);
  const debtors = rows.filter((b) => b.debt > 0);
  const debtLessons = debtors.reduce((n, b) => n + b.debtLessons.length, 0);
  const thisMonth = (() => {
    const d = new Date(now);
    return d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth();
  })();
  const monthName = MONTHS[month.getMonth()].toLowerCase();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center">
          <IconButton size="md" label="Попередній місяць" onClick={() => setMonth(addMonths(month, -1))}>
            <ChevronLeft size={18} />
          </IconButton>
          <IconButton size="md" label="Наступний місяць" onClick={() => setMonth(addMonths(month, 1))}>
            <ChevronRight size={18} />
          </IconButton>
        </div>
        <h2 className="font-heading text-lg font-bold">
          {MONTHS[month.getMonth()]} {month.getFullYear()}
        </h2>
        <ExportButton
          className="ml-auto"
          month={month}
          build={() => paymentsWorkbook(month, lessons, billing, money, students, now)}
        />
        <Button size="sm" className="gap-1" onClick={() => setPkgFor("")} disabled={students.length === 0}>
          <Plus size={15} /> Абонемент
        </Button>
      </div>

      <dl className="grid gap-3 sm:grid-cols-3">
        <Tile
          label="Борг зараз"
          value={uah(debt)}
          tone={debt > 0 ? "danger" : undefined}
          hint={debt > 0 ? `${debtors.length} ${debtors.length === 1 ? "учень" : "учнів"} · ${debtLessons} ${lessonsWord(debtLessons)}` : "Ніхто не винен"}
        />
        <Tile
          label={thisMonth ? "Отримано цього місяця" : `Отримано за ${monthName}`}
          value={uah(money.received)}
          hint={money.history.length ? `${money.history.length} ${money.history.length === 1 ? "оплата" : money.history.length < 5 ? "оплати" : "оплат"}` : "Оплат ще не було"}
        />
        <Tile
          label={thisMonth ? "Очікується до кінця місяця" : `Заплановано на ${monthName}`}
          value={uah(money.expected)}
          hint="Заплановані уроки з ціною, крім оплачених абонементом"
        />
      </dl>

      <section className={cn(card, "overflow-hidden")} aria-labelledby="pay-students">
        <h3 id="pay-students" className="px-4 pt-3.5 pb-2 text-sm font-semibold">
          Учні
        </h3>
        {rows.length === 0 ? (
          <p className="px-4 pb-4 text-sm text-muted-foreground">
            Тут зʼявляться учні, щойно ви додасте їх і проведете перші уроки.
          </p>
        ) : (
          <ul className="divide-y divide-border/50 border-t border-border/50">
            {rows.map((b) => (
              <StudentRow
                key={b.studentId}
                b={b}
                colorOf={colorOf}
                open={expanded === b.studentId}
                onToggle={() => setExpanded(expanded === b.studentId ? null : b.studentId)}
                onPackage={() => setPkgFor(b.studentId)}
              />
            ))}
          </ul>
        )}
      </section>

      <section className={cn(card, "overflow-hidden")} aria-labelledby="pay-history">
        <h3 id="pay-history" className="px-4 pt-3.5 pb-2 text-sm font-semibold">
          Оплати за {monthName}
        </h3>
        {money.history.length === 0 ? (
          <p className="px-4 pb-4 text-sm text-muted-foreground">
            Позначайте «Оплачено» в календарі або записуйте абонементи — оплати збиратимуться тут.
          </p>
        ) : (
          <ul className="divide-y divide-border/50 border-t border-border/50">
            {money.history.map((h) => (
              <li key={h.key} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <span className="w-14 shrink-0 text-xs text-muted-foreground tabular-nums">{formatDayMonth(new Date(h.ms))}</span>
                <span className={cn("size-2 shrink-0 rounded-full", colorOf(h.studentId).dot)} />
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-medium">{h.studentName}</span>
                  <span className="text-muted-foreground"> · {h.label}</span>
                </span>
                <span className="font-semibold tabular-nums">{uah(h.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <PackageDialog
        open={pkgFor !== null}
        tutorId={tutorId}
        students={students}
        studentId={pkgFor || undefined}
        priceOf={(id) => lastPriceFor(lessons, id)}
        onClose={() => setPkgFor(null)}
      />
    </div>
  );
}

const noSubscribe = () => () => {};

/** The month as an Excel table: shared to a messenger on a phone, downloaded on a computer. */
function ExportButton({ month, build, className }: { month: Date; build: () => Blob; className?: string }) {
  const [busy, setBusy] = useState(false);
  // The server can't know the device: it renders «download», the client then reads the real one.
  const share = useSyncExternalStore(noSubscribe, sharesFiles, () => false);
  const Icon = share ? Share2 : Download;
  const run = async () => {
    setBusy(true);
    try {
      await saveFile(build(), paymentsFileName(month), `Оплати — ${MONTHS[month.getMonth()]} ${month.getFullYear()}`);
    } catch {
      toast.error("Не вдалося створити таблицю");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button
      size="sm"
      variant="outline"
      className={cn("gap-1.5", className)}
      onClick={() => void run()}
      disabled={busy}
      title="Таблиця Excel за цей місяць: підсумок по учнях, оплати, уроки й борги"
    >
      <Icon size={14} /> Excel
    </Button>
  );
}

function Tile({ label, value, hint, tone }: { label: string; value: string; hint: string; tone?: "danger" }) {
  return (
    <div className={cn(card, "px-4 py-3")}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("font-heading text-2xl font-bold tabular-nums", tone === "danger" && "text-red-600 dark:text-red-400")}>{value}</dd>
      <dd className="text-xs text-muted-foreground">{hint}</dd>
    </div>
  );
}

const dateList = (list: Lesson[]) => list.map((l) => formatDayMonth(l.start.toDate())).join(", ");

function StudentRow({
  b,
  colorOf,
  open,
  onToggle,
  onPackage,
}: {
  b: StudentBalance;
  colorOf: ColorOf;
  open: boolean;
  onToggle: () => void;
  onPackage: () => void;
}) {
  const [confirmPkg, setConfirmPkg] = useState<LessonPackage | null>(null);
  const [price, setPrice] = useState("");
  const color = colorOf(b.studentId);
  const n = b.debtLessons.length;

  const payAll = async (list: Lesson[]) => {
    const ids = list.map((l) => l.id);
    try {
      await setLessonsPaid(ids, true);
    } catch {
      toast.error("Не вдалося зберегти оплату");
      return;
    }
    const sum = list.reduce((s, l) => s + (l.price ?? 0), 0);
    toast(
      (t) => (
        <span className="flex items-center gap-3 text-sm">
          Записано {uah(sum)}
          <button
            type="button"
            className="font-semibold underline underline-offset-4"
            onClick={() => {
              toast.dismiss(t.id);
              void setLessonsPaid(ids, false).catch(() => toast.error("Не вдалося скасувати"));
            }}
          >
            Скасувати
          </button>
        </span>
      ),
      { duration: 6000 },
    );
  };

  const applyPrice = async () => {
    const p = Number(price);
    if (!price.trim() || !Number.isFinite(p) || p < 0) return;
    try {
      await setLessonsPrice(
        b.unpricedLessons.map((l) => l.id),
        p,
      );
      setPrice("");
      toast.success("Ціну вказано");
    } catch {
      toast.error("Не вдалося зберегти ціну");
    }
  };

  // The one line that says where this student stands.
  const status =
    b.debt > 0 ? (
      <span className="font-semibold text-red-600 dark:text-red-400">
        Борг {uah(b.debt)} · {n} {lessonsWord(n)}
      </span>
    ) : b.unpricedLessons.length > 0 ? (
      <span className="text-amber-700 dark:text-amber-300">
        {b.unpricedLessons.length} {b.unpricedLessons.length === 1 ? "проведений урок" : "проведені уроки"} без ціни
      </span>
    ) : b.packages.length > 0 ? (
      <span className={cn(b.packageLeft <= 1 ? "text-amber-700 dark:text-amber-300" : "text-muted-foreground")}>
        Абонемент: {b.packageLeft === 0 ? "закінчився" : `залишилось ${b.packageLeft} ${lessonsWord(b.packageLeft)}`}
      </span>
    ) : (
      <span className="text-muted-foreground">Усе оплачено</span>
    );

  return (
    <li>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="group flex min-w-0 flex-1 items-center gap-3 text-left outline-none"
        >
          <span className={cn("grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white", color.dot)}>
            {b.studentName.trim().charAt(0).toUpperCase() || "?"}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold group-hover:underline group-focus-visible:underline underline-offset-4">
              {b.studentName}
            </span>
            <span className="block truncate text-xs">{status}</span>
          </span>
          <ChevronDown size={16} className={cn("shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
        </button>
        <div className="flex shrink-0 items-center gap-1.5 max-sm:basis-full max-sm:pl-12">
          {b.debt > 0 && (
            <>
              <Button size="sm" onClick={() => void payAll(b.debtLessons)}>
                Оплачено {uah(b.debt)}
              </Button>
            </>
          )}
          {/* Renewing is for those who buy packages; a first one starts from «+ Абонемент» above or the row. */}
          {b.debt === 0 && b.packages.length > 0 && (
            <Button size="sm" variant="outline" className="gap-1.5" onClick={onPackage}>
              <Ticket size={13} /> Абонемент
            </Button>
          )}
        </div>
      </div>

      {open && (
        <div className="space-y-3 bg-muted/30 px-4 py-3 sm:pl-16">
          {b.debtLessons.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground">Не оплачені уроки</p>
              <ul>
                {b.debtLessons.map((l) => (
                  <li key={l.id} className="flex items-center gap-3 py-1 text-sm">
                    <span className="w-20 shrink-0 tabular-nums">{formatDayMonth(l.start.toDate())}</span>
                    <span className="min-w-0 flex-1 truncate text-muted-foreground">{l.groupName ? `Група «${l.groupName}»` : l.title}</span>
                    <span className="font-semibold tabular-nums">{uah(l.price ?? 0)}</span>
                    <Button size="xs" variant="outline" onClick={() => void payAll([l])}>
                      Оплачено
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {b.unpricedLessons.length > 0 && (
            <form
              className="flex flex-wrap items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void applyPrice();
              }}
            >
              <p className="text-xs text-muted-foreground">
                Без ціни: {dateList(b.unpricedLessons)}. Ціна за урок:
              </p>
              <TextInput
                type="number"
                min={0}
                step={50}
                inputMode="numeric"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="₴"
                className="h-8 w-24 tabular-nums"
                aria-label="Ціна за урок, ₴"
              />
              <Button size="sm" type="submit" variant="outline" disabled={!price.trim()}>
                Вказати
              </Button>
            </form>
          )}

          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground">Абонементи</p>
            {b.packages.length === 0 ? (
              <p className="text-sm text-muted-foreground">Ще не було.</p>
            ) : (
              <ul>
                {[...b.packages].reverse().map((p) => (
                  <li key={p.id} className="flex items-center gap-3 py-1 text-sm">
                    <span className="w-20 shrink-0 tabular-nums">{formatDayMonth(p.paidAt.toDate())}</span>
                    <span className="min-w-0 flex-1 truncate text-muted-foreground">
                      {p.lessons} {lessonsWord(p.lessons)}
                    </span>
                    <span className="font-semibold tabular-nums">{uah(p.amount)}</span>
                    <IconButton label="Видалити абонемент" tone="danger" onClick={() => setConfirmPkg(p)}>
                      <Trash2 size={14} />
                    </IconButton>
                  </li>
                ))}
              </ul>
            )}
            <Button size="xs" variant="ghost" className="gap-1 -ml-2" onClick={onPackage}>
              <Plus size={12} /> Новий абонемент
            </Button>
          </div>

          <Link href={`/tutor/students/${b.studentId}`} className="inline-block text-xs font-semibold text-muted-foreground hover:text-foreground">
            Кабінет учня →
          </Link>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmPkg}
        title="Видалити абонемент?"
        description="Уроки, які він покривав, знову стануть неоплаченими."
        onConfirm={() => {
          const p = confirmPkg;
          setConfirmPkg(null);
          if (p) void deletePackage(p.id).catch(() => toast.error("Не вдалося видалити абонемент"));
        }}
        onCancel={() => setConfirmPkg(null)}
      />
    </li>
  );
}
