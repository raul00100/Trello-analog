import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  usePresence,
  useReducedMotion,
} from "framer-motion";
import { Button } from "../../../../shared/components/ui/button";
import { Input } from "../../../../shared/components/ui/input";
import type { Board, Column } from "../../model/boardTypes";

import DoneIcon from "@mui/icons-material/Done";
import HourglassBottomIcon from "@mui/icons-material/HourglassBottom";

type ColumnEditModalProps = {
  column: Column;
  isCreating: boolean;
  onSave: (name: string) => void;
  onDelete: () => void;
  onCancel: () => void;
  onEditTodo: (todoId: string) => void;
  boardsToMove: Board[];
  onMove: (targetBoardId: string, name: string) => void;
};

export default function ColumnEditModal({
  column,
  isCreating,
  onSave,
  onDelete,
  onCancel,
  onEditTodo,
  boardsToMove,
  onMove,
}: ColumnEditModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(column.name);
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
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
        <h2 id="column-edit-title" className="text-xl font-semibold xl:text-2xl">
          {isCreating ? "Create new column" : "Edit column"}
        </h2>
        <Input
          ref={inputRef}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Column name"
          className="border-zinc-600 bg-black text-white focus-visible:ring-white focus-visible:ring-offset-0 xl:h-12 xl:text-lg"
        />
        {column.createdAt && !isCreating && (
          <p className="text-sm text-zinc-400 xl:text-base">
            Created at:{" "}
            <time dateTime={column.createdAt}>
              {new Date(column.createdAt).toLocaleString(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </time>
          </p>
        )}
        <motion.section
          initial={false}
          animate={
            selectedBoardId
              ? { height: 0, opacity: 0 }
              : { height: "auto", opacity: 1 }
          }
          transition={{ duration: 0.24, ease: "easeInOut" }}
          className="min-h-0 overflow-hidden"
        >
          <h3 id="column-todos-title" className="mb-2 font-medium xl:text-lg">
            Todos ({column.todos.length})
          </h3>
          {column.todos.length > 0 ? (
            <ul className="max-h-64 space-y-2 overflow-y-auto rounded-md border border-zinc-700 p-3 xl:max-h-80 xl:p-4">
              {column.todos.map((todo) => (
                <li key={todo.id} className="min-w-0 text-sm xl:text-base">
                  <button
                    type="button"
                    onClick={() => onEditTodo(todo.id)}
                    className="flex w-full min-w-0 min-h-8 px-2 py-1 cursor-pointer items-center gap-2 rounded text-left hover:bg-white/10 focus-visible:outline focus-visible:outline-white xl:min-h-10 xl:px-3 xl:py-2"
                  >
                    <span className="flex min-w-0 flex-1 flex-col items-start">
                      <span
                        className={`w-full truncate ${
                          todo.done ? "text-zinc-400 line-through" : ""
                        }`}
                      >
                        {todo.text}
                      </span>
                    </span>
                    <span className="shrink-0">
                      {todo.done ? (
                        <DoneIcon fontSize="small" />
                      ) : (
                        <HourglassBottomIcon fontSize="small" />
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-md border border-zinc-700 p-3 text-sm text-zinc-400 xl:p-4 xl:text-base">
              No todos in this column.
            </p>
          )}
        </motion.section>
        {!isCreating && (
          <section className="grid gap-2">
            <h3 className="font-medium xl:text-lg">Move column to another board</h3>
            {boardsToMove.length > 0 ? (
              <>
                <select
                  id="column-target-board"
                  value={selectedBoardId ?? ""}
                  onChange={(event) =>
                    setSelectedBoardId(event.target.value || null)
                  }
                  className="h-9 w-full rounded-md border border-zinc-600 bg-black px-3 py-1 text-base text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-0 md:text-sm xl:h-11 xl:px-4 xl:text-base"
                >
                  <option value="" disabled>
                    Select a board
                  </option>
                  {boardsToMove.map((board) => (
                    <option key={board.id} value={board.id}>
                      {board.name}
                    </option>
                  ))}
                </select>
              </>
            ) : (
              <p className="rounded-md border border-zinc-700 p-3 text-sm text-zinc-400 xl:p-4 xl:text-base">
                No other boards available.
              </p>
            )}
          </section>
        )}
        <div
          className={`flex flex-wrap items-center gap-3 ${
            selectedBoardId ? "justify-end" : "justify-between"
          }`}
        >
          {selectedBoardId ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelectedBoardId(null)}
              className="xl:h-11 xl:px-6 xl:text-base"
            >
              Cancel
            </Button>
          ) : (
            <>
              {!isCreating && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={onDelete}
                  className="xl:h-11 xl:px-6 xl:text-base"
                >
                  Delete column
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
            </>
          )}
          <AnimatePresence initial={false}>
            {selectedBoardId && (
              <motion.div
                key="move-column-button"
                initial={{ height: 0, opacity: 0, y: -4 }}
                animate={{ height: "auto", opacity: 1, y: 0 }}
                exit={{ height: 0, opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <Button
                  type="button"
                  variant="secondary"
                  disabled={name.trim() === ""}
                  onClick={() => onMove(selectedBoardId, name.trim())}
                  className="xl:h-11 xl:px-6 xl:text-base"
                >
                  Move column
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </form>
    </motion.dialog>
  );
}
