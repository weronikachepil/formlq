"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { canTutor } from "@/lib/roles";
import { boardLink, getBoardSettings, updateBoardSettings, type Board, type BoardSettings } from "@/lib/boards";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { Popover, SwitchRow } from "@/components/board/controls";
import { Icon } from "@/components/board/icons";

interface BoardTopBarProps {
  board: Board;
  isOwner: boolean;
  onOpenVersions: () => void;
  /** Saves the board (PNG: this page, PDF: all pages); everyone may save. */
  onExport?: (kind: "png" | "pdf") => void;
}

/**
 * mathboard `.board-bar`: back, title and the owner's controls. One slim row: every pixel
 * of height here is taken from the sheet, which matters most on a tablet. Access settings
 * are set once per lesson, so they fold into one button that still shows their state.
 */
export function BoardTopBar({ board, isOwner, onOpenVersions, onExport }: BoardTopBarProps) {
  const { userProfile } = useAuth();
  return (
    <div className="board-bar">
      <Link
        className="bb-back"
        href={canTutor(userProfile?.role) ? "/tutor/boards" : "/dashboard/boards"}
        aria-label="До списку дошок"
        title="До списку дошок"
      >
        <Icon name="chevron_left" size={22} />
      </Link>
      <span className="title" title={board.title}>
        {board.title}
      </span>
      {isOwner ? (
        <OwnerControls boardId={board.id} onOpenVersions={onOpenVersions} save={onExport && <SaveMenu onExport={onExport} />} />
      ) : (
        onExport && (
          <div className="bb-actions">
            <SaveMenu onExport={onExport} />
          </div>
        )
      )}
    </div>
  );
}

/** «Save»: one button, two clear choices (what each file holds is said under its name). */
function SaveMenu({ onExport }: { onExport: (kind: "png" | "pdf") => void }) {
  return (
    <Popover
      label="Зберегти дошку"
      end
      menu
      button={<Icon name="download" size={19} />}
      className="bb-icon"
    >
      {(close) => (
        <>
          <button
            type="button"
            role="menuitem"
            className="bb-row"
            onClick={() => {
              close();
              onExport("png");
            }}
          >
            <Icon name="png" size={20} />
            <span>
              <b>Картинка PNG</b>
              <small>Лише цей аркуш</small>
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="bb-row"
            onClick={() => {
              close();
              onExport("pdf");
            }}
          >
            <Icon name="pdf" size={20} />
            <span>
              <b>Документ PDF</b>
              <small>Усі аркуші дошки</small>
            </span>
          </button>
        </>
      )}
    </Popover>
  );
}

function OwnerControls({
  boardId,
  onOpenVersions,
  save,
}: {
  boardId: string;
  onOpenVersions: () => void;
  save?: React.ReactNode;
}) {
  const [settings, setSettings] = useState<BoardSettings | null>(null);
  const { copied, copy } = useCopyToClipboard(2500);

  useEffect(() => {
    let alive = true;
    getBoardSettings(boardId)
      .then((s) => alive && setSettings(s))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [boardId]);

  async function toggle(key: keyof BoardSettings) {
    if (!settings) return;
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    try {
      await updateBoardSettings(boardId, { [key]: next[key] });
    } catch {
      setSettings(settings);
      toast.error("Не вдалося змінити доступ");
    }
  }

  const edit = settings?.studentEdit ?? true;
  const protect = settings?.studentProtect ?? true;
  // The button names the state that matters most, and turns amber when students are held back.
  const restricted = !edit || !protect;
  const accessLabel = !edit ? "Учні дивляться" : protect ? "Учні малюють" : "Учні змінюють усе";

  return (
    <div className="bb-actions">
      <Popover
        label={`Доступ учнів: ${accessLabel}`}
        className={restricted ? "bb-restricted" : undefined}
        end
        disabled={!settings}
        button={
          <>
            <Icon name={edit ? "pen" : "eye"} size={18} />
            <span className="bb-label">{accessLabel}</span>
            <Icon name="chevron_down" size={14} />
          </>
        }
      >
        <SwitchRow
          title="Учні можуть малювати"
          text={edit ? "Пишуть і малюють на дошці разом з вами" : "Зараз учні лише дивляться"}
          on={edit}
          onToggle={() => toggle("studentEdit")}
        />
        <SwitchRow
          title="Учні змінюють лише своє"
          text="Не зітруть і не посунуть чужі об'єкти, зокрема ваші"
          on={protect}
          disabled={!edit}
          onToggle={() => toggle("studentProtect")}
        />
      </Popover>
      {save}
      <button className="bb-icon" title="Версії дошки" aria-label="Версії дошки" onClick={onOpenVersions}>
        <Icon name="history" size={19} />
      </button>
      <button
        className="bb-primary"
        title="Скопіювати посилання для учнів"
        aria-label={copied ? "Посилання скопійовано" : "Скопіювати посилання для учнів"}
        onClick={() => copy(boardLink(boardId))}
      >
        <Icon name="link" size={18} />
        <span className="bb-label" aria-live="polite">{copied ? "Скопійовано ✓" : "Посилання"}</span>
      </button>
    </div>
  );
}
