import { useEffect, useRef, useState } from "react";
import { motion, usePresence, useReducedMotion } from "framer-motion";

import { Button } from "../../../../shared/components/ui/button";
import { Input } from "../../../../shared/components/ui/input";
import type { Board } from "../../model/boardTypes";

type BoardEditModalProps = {
  board: Board;
  isCreating: boolean;
  onSave: (name: string) => void;
  onDelete: () => void;
  onCancel: () => void;
  onOpenColumn: (columnId: string) => void;
};

export default function BoardEditModal({
  board,
  isCreating,
  onSave,
  onDelete,
  onCancel,
  onOpenColumn,
}: BoardEditModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(board.name);
  const [isPresent, safeToRemove] = usePresence();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    const input = inputRef.current;
    input?.focus();
    input?.setSelectionRange(input.value.length, input.value.length);
    return () => dialog.close();
  }, []);

  return (
    <motion.dialog
      ref={dialogRef}
      data-modal-motion=""
      data-exiting={!isPresent ? "" : undefined}
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={
        isPresent
          ? { opacity: 1, scale: 1, y: 0 }
          : { opacity: 0, scale: 0.96, y: 8 }
      }
      transition={{
        duration: reduceMotion ? 0 : 0.18,
        ease: [0.22, 1, 0.36, 1],
      }}
      onAnimationComplete={() => {
        if (!isPresent) safeToRemove?.();
      }}
      style={{ pointerEvents: isPresent ? "auto" : "none" }}
      onCancel={(event) => {
        event.preventDefault();
        if (isPresent) onCancel();
      }}
      onClick={(event) => {
        if (isPresent && event.target === event.currentTarget) onCancel();
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[min(90vw,32rem)] max-w-none overflow-y-auto rounded-xl border border-zinc-600 bg-zinc-950 p-0 text-white shadow-xl xl:max-h-[92vh] xl:w-[min(90vw,40rem)]"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave(name.trim());
        }}
        className="flex flex-col gap-5 p-5 xl:gap-6 xl:p-6"
      >
        <h2 id="board-edit-title" className="text-xl font-semibold xl:text-2xl">
          {isCreating ? "Create new board" : "Edit board"}
        </h2>
        <Input
          ref={inputRef}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Board name"
          className="border-zinc-600 bg-black text-white focus-visible:ring-white focus-visible:ring-offset-0 xl:h-12 xl:text-lg"
        />
        {!isCreating && (
          <p className="text-sm text-zinc-400 xl:text-base">
            Created at:{" "}
            <time dateTime={board.createdAt}>
              {new Date(board.createdAt).toLocaleString(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </time>
          </p>
        )}
        <section className="min-h-0">
          <h3 className="mb-2 font-medium xl:text-lg">
            Columns ({board.lists.length})
          </h3>
          {board.lists.length > 0 ? (
            <ul className="max-h-64 space-y-2 overflow-y-auto rounded-md border border-zinc-700 p-3 xl:max-h-80 xl:p-4">
              {board.lists.map((column) => (
                <li key={column.id}>
                  <button
                    type="button"
                    onClick={() => onOpenColumn(column.id)}
                    className="w-full truncate rounded px-2 py-1 text-left text-sm hover:bg-white/10 focus-visible:outline focus-visible:outline-white xl:py-2 xl:text-base"
                  >
                    {column.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-md border border-zinc-700 p-3 text-sm text-zinc-400 xl:p-4 xl:text-base">
              No columns in this board.
            </p>
          )}
        </section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {!isCreating && (
            <Button
              type="button"
              variant="destructive"
              onClick={onDelete}
              className="xl:h-11 xl:px-6 xl:text-base"
            >
              Delete board
            </Button>
          )}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="xl:h-11 xl:px-6 xl:text-base"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={name.trim() === ""}
              variant="secondary"
              className="xl:h-11 xl:px-6 xl:text-base"
            >
              {isCreating ? "Create" : "Save"}
            </Button>
          </div>
        </div>
      </form>
    </motion.dialog>
  );
}
