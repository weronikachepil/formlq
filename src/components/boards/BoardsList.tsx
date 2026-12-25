"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import { Menu } from "@base-ui/react/menu";
import { Link2, MoreHorizontal, Pencil, Plus, Trash2, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  boardErrorMessage,
  boardLink,
  createBoard,
  deleteBoard,
  forgetBoardVisit,
  renameBoard,
  subscribeBoardVisits,
  subscribeOwnerBoards,
  DEFAULT_BOARD_TITLE,
  type Board,
  type BoardVisit,
} from "@/lib/boards";
import { timeAgo } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IconButton } from "@/components/ui/icon-button";
import { EmptyState } from "@/components/ui/empty-state";
import { SpinnerPage } from "@/components/ui/spinner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SearchInput } from "@/components/ui/search-input";
import { menuItemCls, menuPopupCls, menuTriggerCls } from "@/components/ui/menu-styles";
import { cn } from "@/lib/utils";
import { RenameBoardDialog } from "@/components/boards/RenameBoardDialog";

interface BoardsListProps {
  /** Shown in the empty state of «Мої дошки». */
  emptyHint: string;
  /** Fallback author name for new boards. */
  fallbackName: string;
}

/**
 * «Дошки» for anyone: boards I own (create, share, rename, delete) and boards
 * of others I've opened by link or from a lesson.
 */
export function BoardsList({ emptyHint, fallbackName }: BoardsListProps) {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [naming, setNaming] = useState(false);
  const [query, setQuery] = useState("");
  const [renaming, setRenaming] = useState<Board | null>(null);
  const [deleting, setDeleting] = useState<Board | null>(null);
  const [visits, setVisits] = useState<BoardVisit[]>([]);

  useEffect(() => {
    if (!user) return;
    return subscribeBoardVisits(user.uid, setVisits, (e) => console.error("[boards] visits failed:", e));
  }, [user]);

  useEffect(() => {
    if (!user) return;
    return subscribeOwnerBoards(
      user.uid,
      (list) => {
        setBoards(list);
        setLoading(false);
      },
      (e) => {
        console.error("[boards] list failed:", e);
        toast.error(boardErrorMessage(e, "Не вдалося завантажити дошки"));
        setLoading(false);
      },
    );
  }, [user]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setCreating(true);
    try {
      const id = await createBoard(
        user.uid,
        userProfile?.displayName || user.displayName || fallbackName,
        title || DEFAULT_BOARD_TITLE,
      );
      router.push(`/board/${id}`);
    } catch (e) {
      console.error("[boards] create failed:", e);
      toast.error(boardErrorMessage(e, "Не вдалося створити дошку"));
      setCreating(false);
    }
  }

  async function copyLink(b: Board) {
    try {
      await navigator.clipboard.writeText(boardLink(b.id));
      toast.success("Посилання скопійовано");
    } catch {
      toast.error("Не вдалося скопіювати");
    }
  }

  async function handleDelete(b: Board) {
    setDeleting(null);
    try {
      await deleteBoard(b.id);
      toast.success("Дошку видалено");
    } catch {
      toast.error("Не вдалося видалити дошку");
    }
  }

  async function handleForget(v: BoardVisit) {
    if (!user) return;
    try {
      await forgetBoardVisit(user.uid, v.id);
    } catch {
      toast.error("Не вдалося прибрати дошку зі списку");
    }
  }

  const q = query.trim().toLowerCase();
  const shownBoards = q ? boards.filter((b) => b.title.toLowerCase().includes(q)) : boards;
  const shownVisits = q ? visits.filter((v) => v.title.toLowerCase().includes(q)) : visits;
  // A filter only earns its place once the lists stop fitting on a screen.
  const searchable = boards.length + visits.length > 8;

  return (
    <div className="space-y-8">
      <section className="space-y-3" aria-labelledby="my-boards">
        <div className="flex min-h-11 flex-wrap items-center gap-2">
          <h2 id="my-boards" className="mr-auto px-1 font-heading text-lg font-bold">
            Мої дошки
            {boards.length > 0 && <span className="ml-2 text-sm font-medium text-muted-foreground">{boards.length}</span>}
          </h2>
          {searchable && !naming && (
            <SearchInput value={query} onChange={setQuery} size="sm" placeholder="Знайти дошку" wrapperClassName="w-full sm:w-56 order-last sm:order-none" />
          )}
          {naming ? (
            <form onSubmit={handleCreate} className="flex w-full gap-2 sm:w-auto">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setNaming(false);
                    setTitle("");
                  }
                }}
                placeholder="Назва, напр. «Квадратні рівняння, 9 клас»"
                aria-label="Назва нової дошки"
                maxLength={100}
                autoFocus
                className="h-10 sm:w-80"
              />
              <Button type="submit" disabled={creating} className="h-10 px-4">
                Створити
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="h-10 px-3"
                onClick={() => {
                  setNaming(false);
                  setTitle("");
                }}
              >
                Скасувати
              </Button>
            </form>
          ) : (
            <Button onClick={() => setNaming(true)} className="h-10 gap-1.5 px-4">
              <Plus size={16} />
              Нова дошка
            </Button>
          )}
        </div>

        {loading ? (
          <SpinnerPage />
        ) : boards.length === 0 ? (
          <EmptyState emoji="🧑‍🏫" title="Дошок ще немає" description={emptyHint} />
        ) : shownBoards.length === 0 ? (
          <p className="px-1 text-sm text-muted-foreground">Немає дошок із «{query.trim()}».</p>
        ) : (
          <ul className="divide-y divide-border/50 overflow-hidden rounded-[18px] border bg-card">
            {shownBoards.map((b) => (
              <BoardRow
                key={b.id}
                href={`/board/${b.id}`}
                title={b.title}
                meta={`Змінено ${timeAgo(b.updatedAt?.toDate())}`}
              >
                <button
                  type="button"
                  onClick={() => copyLink(b)}
                  title="Скопіювати посилання для учнів"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground pointer-coarse:h-10"
                >
                  <Link2 size={15} />
                  <span className="hidden sm:inline">Посилання</span>
                </button>
                <Menu.Root>
                  <Menu.Trigger aria-label={`Дії з дошкою «${b.title}»`} className={menuTriggerCls}>
                    <MoreHorizontal size={17} />
                  </Menu.Trigger>
                  <Menu.Portal>
                    <Menu.Positioner sideOffset={6} align="end" className="z-50 outline-none">
                      <Menu.Popup className={menuPopupCls}>
                        <Menu.Item onClick={() => setRenaming(b)} className={menuItemCls}>
                          <Pencil size={15} className="shrink-0 text-muted-foreground" />
                          Перейменувати
                        </Menu.Item>
                        <Menu.Item onClick={() => setDeleting(b)} className={cn(menuItemCls, "text-destructive")}>
                          <Trash2 size={15} className="shrink-0" />
                          Видалити
                        </Menu.Item>
                      </Menu.Popup>
                    </Menu.Positioner>
                  </Menu.Portal>
                </Menu.Root>
              </BoardRow>
            ))}
          </ul>
        )}
      </section>

      {shownVisits.length > 0 && (
        <section className="space-y-3" aria-labelledby="shared-boards">
          <h2 id="shared-boards" className="px-1 font-heading text-lg font-bold">
            Доступні мені<span className="ml-2 text-sm font-medium text-muted-foreground">{shownVisits.length}</span>
          </h2>
          <ul className="divide-y divide-border/50 overflow-hidden rounded-[18px] border bg-card">
            {shownVisits.map((v) => (
              <BoardRow
                key={v.id}
                href={`/board/${v.id}`}
                title={v.title}
                meta={`${v.ownerName ? `${v.ownerName} · ` : ""}відкрито ${timeAgo(v.visitedAt?.toDate())}`}
              >
                <IconButton label="Прибрати зі списку" onClick={() => handleForget(v)}>
                  <X size={15} />
                </IconButton>
              </BoardRow>
            ))}
          </ul>
        </section>
      )}

      <RenameBoardDialog
        open={!!renaming}
        initialTitle={renaming?.title ?? ""}
        onSave={async (t) => {
          if (renaming) await renameBoard(renaming.id, t);
        }}
        onClose={() => setRenaming(null)}
      />
      <ConfirmDialog
        open={!!deleting}
        title={`Видалити дошку «${deleting?.title ?? ""}»?`}
        description="Дошку, її вміст і всі версії буде видалено назавжди."
        onConfirm={() => deleting && handleDelete(deleting)}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

/** One board: the title is the link and stretches over the row; actions sit above it. */
function BoardRow({ href, title, meta, children }: { href: string; title: string; meta: string; children: React.ReactNode }) {
  return (
    <li className="relative flex items-center gap-2 px-4 py-3 transition-colors hover:bg-muted/40 focus-within:bg-muted/40">
      <div className="min-w-0 flex-1">
        <Link
          href={href}
          title={title}
          className="block truncate text-[15px] font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline"
        >
          {title}
        </Link>
        <p className="truncate text-xs text-muted-foreground">{meta}</p>
      </div>
      <div className="relative z-10 flex shrink-0 items-center gap-0.5">{children}</div>
    </li>
  );
}
