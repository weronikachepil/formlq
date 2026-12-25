"use client";

import { useState } from "react";
import { Timestamp } from "firebase/firestore";
import toast from "react-hot-toast";
import { Ticket, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { createPackage, lessonsWord, uah } from "@/lib/payments";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Select, SelectItem } from "@/components/ui/select";
import { TextInput } from "@/components/ui/text-field";
import { DatePicker, toDateValue } from "@/components/ui/date-time-picker";

const COUNTS = [4, 8, 12];

export interface PackageDialogProps {
  open: boolean;
  tutorId: string;
  students: { studentId: string; studentName: string }[];
  /** Preselected student. */
  studentId?: string;
  /** A student's usual price per lesson, to suggest the sum. */
  priceOf: (studentId: string) => number | undefined;
  onClose: () => void;
}

/** «Абонемент»: the student paid for several lessons ahead. */
export function PackageDialog({ open, ...rest }: PackageDialogProps) {
  return (
    <Dialog open={open} onClose={rest.onClose} size="sm" closeOnBackdrop={false} className="max-w-md p-6">
      {open && <PackageForm key={rest.studentId ?? ""} {...rest} />}
    </Dialog>
  );
}

function PackageForm({ tutorId, students, studentId: initialStudent, priceOf, onClose }: Omit<PackageDialogProps, "open">) {
  const [studentId, setStudentId] = useState(initialStudent ?? "");
  const [count, setCount] = useState(8);
  const [countText, setCountText] = useState("");
  const suggest = (id: string, n: number) => {
    const p = id ? priceOf(id) : undefined;
    return p ? String(p * n) : "";
  };
  const [amount, setAmount] = useState(() => suggest(initialStudent ?? "", 8));
  // Once typed by hand, the sum no longer follows the count.
  const [amountTouched, setAmountTouched] = useState(false);
  const [date, setDate] = useState(() => toDateValue(new Date()));
  const [busy, setBusy] = useState(false);

  const amountNum = Number(amount);
  const paidAt = new Date(`${date}T12:00`);
  const valid = !!studentId && count > 0 && amount.trim() !== "" && Number.isFinite(amountNum) && amountNum >= 0 && !Number.isNaN(paidAt.getTime());
  const perLesson = valid && count ? Math.round(amountNum / count) : 0;

  const pickCount = (n: number) => {
    setCount(n);
    if (!amountTouched) setAmount(suggest(studentId, n));
  };

  async function save() {
    if (!valid || busy) return;
    setBusy(true);
    try {
      const student = students.find((s) => s.studentId === studentId);
      await createPackage({
        tutorId,
        studentId,
        studentName: student?.studentName,
        lessons: count,
        amount: amountNum,
        paidAt: Timestamp.fromDate(paidAt),
      });
      toast.success(`Абонемент на ${count} ${lessonsWord(count)} записано`);
      onClose();
    } catch {
      toast.error("Не вдалося зберегти абонемент. Спробуйте ще раз");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-300">
          <Ticket size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-heading text-lg font-bold leading-tight">Абонемент</p>
          <p className="text-xs text-muted-foreground">Оплата кількох уроків наперед</p>
        </div>
        <button
          type="button"
          aria-label="Закрити"
          onClick={onClose}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
        >
          <X size={17} />
        </button>
      </div>

      <label className="block space-y-1">
        <span className="block text-xs font-semibold text-muted-foreground px-1">Учень</span>
        <Select
          value={studentId}
          className="w-full"
          onValueChange={(v) => {
            setStudentId(v);
            if (!amountTouched) setAmount(suggest(v, count));
          }}
        >
          <SelectItem value="">
            <span className="text-muted-foreground">Оберіть...</span>
          </SelectItem>
          {students.map((s) => (
            <SelectItem key={s.studentId} value={s.studentId}>
              {s.studentName}
            </SelectItem>
          ))}
        </Select>
      </label>

      <div className="space-y-1">
        <span className="block text-xs font-semibold text-muted-foreground px-1">Уроків</span>
        <div role="radiogroup" aria-label="Кількість уроків" className="grid grid-cols-4 gap-1.5">
          {COUNTS.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={count === n && !countText}
              onClick={() => {
                setCountText("");
                pickCount(n);
              }}
              className={cn(
                "h-10 rounded-[12px] text-sm font-semibold tabular-nums transition-colors",
                count === n && !countText
                  ? "bg-primary text-primary-foreground shadow-pill-dark"
                  : "border border-glass-edge bg-glass shadow-pill hover:bg-glass-strong",
              )}
            >
              {n}
            </button>
          ))}
          <label>
            <span className="sr-only">Інша кількість уроків</span>
            <TextInput
              type="number"
              min={1}
              placeholder="інша"
              inputMode="numeric"
              value={countText}
              onChange={(e) => {
                setCountText(e.target.value);
                const n = Math.round(Number(e.target.value));
                if (n >= 1) pickCount(n);
              }}
              className={cn("tabular-nums text-center", countText && "ring-2 ring-ring/40")}
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-muted-foreground px-1">Сума, ₴</span>
          <TextInput
            type="number"
            min={0}
            step={50}
            inputMode="numeric"
            placeholder="—"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setAmountTouched(true);
            }}
            className="tabular-nums"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-muted-foreground px-1">Дата оплати</span>
          <DatePicker value={date} onChange={setDate} />
        </label>
      </div>

      <p className="text-xs text-muted-foreground px-1">
        {perLesson > 0 && <>Виходить {uah(perLesson)} за урок. </>}
        Абонемент покриває проведені уроки з дати оплати; залишок видно тут і в календарі.
      </p>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <Button type="button" variant="ghost" size="lg" className="bg-muted hover:bg-muted/70" onClick={onClose}>
          Скасувати
        </Button>
        <Button size="lg" type="submit" disabled={!valid || busy}>
          {busy ? "Збереження…" : "Записати"}
        </Button>
      </div>
    </form>
  );
}
