"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";

import { useSharedProvider } from "../shared/context/useSharedProvider";
import { Button } from "../shared/components/ui/button";
import BoardEditModal from "../features/boardContent/components/Modals/BoardEditModal";
import type { Board } from "../features/boardContent/model/boardTypes";

export default function HomePage() {
  const { boards, addBoard, setBoards } = useSharedProvider();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [editingBoardId, setEditingBoardId] = useState<string | null>(null);
  const [newBoardDraft, setNewBoardDraft] = useState<Board | null>(null);
  const [pendingColumnNavigation, setPendingColumnNavigation] = useState<{
    boardIndex: number;
    columnId: string;
  } | null>(null);
  const editingBoard = boards.find((board) => board.id === editingBoardId);
  const editingBoardIndex = boards.findIndex(
    (board) => board.id === editingBoardId,
  );
  const modalBoard = newBoardDraft ?? editingBoard;

  const handleAddBoard = () => {
    setEditingBoardId(null);
    setNewBoardDraft({
      id: crypto.randomUUID(),
      name: "",
      lists: [],
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={pathname}
        initial={{ y: 10 }}
        animate={{ y: 0 }}
        exit={{ y: -10 }}
        transition={{ duration: 0.2 }}
        className="mx-auto flex w-full max-w-6xl flex-col px-5 pt-8 pb-30 text-white xl:max-w-7xl xl:px-8 xl:pt-10"
      >
        <h2 className="mb-2 text-2xl font-semibold xl:text-3xl">Boards</h2>
        <p className="mb-6 text-sm leading-6 text-zinc-300 xl:text-base xl:leading-7">
          Create boards for your projects. Open a board to add columns and tasks
          and keep everything organized.
        </p>

        {boards.length > 0 ? (
          <ul className="grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
            {boards.map((board, index) => (
              <li key={board.id}>
                <div className="relative flex h-32 overflow-hidden rounded-lg border border-white/40 bg-white/10 transition-all duration-300 hover:scale-[1.02] hover:border-white hover:bg-white/20 xl:h-40">
                  <Link
                    to={`/board/${index}`}
                    className="flex min-w-0 flex-1 flex-col justify-between p-5 pr-14 backdrop-blur-md xl:p-6 xl:pr-16"
                  >
                    <span className="truncate text-xl font-semibold xl:text-2xl">
                      {board.name || "Untitled board"}
                    </span>
                    <span className="text-sm text-zinc-300 xl:text-base">
                      {board.lists.length}{" "}
                      {board.lists.length === 1 ? "column" : "columns"}
                    </span>
                  </Link>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setEditingBoardId(board.id)}
                    className="absolute right-3 top-3 text-white hover:bg-white/20 hover:text-white scale-90 xl:scale-100"
                  >
                    <EditIcon />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-zinc-300">
            Create your first board below to get started.
          </p>
        )}

        <button
          type="button"
          onClick={handleAddBoard}
          className="mt-6 flex h-12 w-45 items-center justify-center gap-2 rounded-lg border border-dashed border-white/50 bg-white/10 text-white transition-all duration-300 hover:border-white hover:bg-white/20 xl:h-14 xl:w-52 xl:text-lg"
        >
          <AddIcon />
          Add board
        </button>

        <AnimatePresence
          onExitComplete={() => {
            if (!pendingColumnNavigation) return;
            navigate(`/board/${pendingColumnNavigation.boardIndex}`, {
              state: { openColumnId: pendingColumnNavigation.columnId },
            });
            setPendingColumnNavigation(null);
          }}
        >
          {modalBoard &&
            (newBoardDraft !== null || editingBoardIndex !== -1) && (
              <BoardEditModal
                key={modalBoard.id}
                board={modalBoard}
                isCreating={newBoardDraft !== null}
                onSave={(name) => {
                  if (newBoardDraft) {
                    addBoard(name);
                    setNewBoardDraft(null);
                    return;
                  }
                  if (!editingBoard) return;
                  setBoards((currentBoards) =>
                    currentBoards.map((board) =>
                      board.id === editingBoard.id
                        ? { ...board, name }
                        : board,
                    ),
                  );
                  setEditingBoardId(null);
                }}
                onDelete={() => {
                  if (!editingBoard) return;
                  setBoards((currentBoards) =>
                    currentBoards.filter(
                      (board) => board.id !== editingBoard.id,
                    ),
                  );
                  setEditingBoardId(null);
                }}
                onCancel={() => {
                  setEditingBoardId(null);
                  setNewBoardDraft(null);
                }}
                onOpenColumn={(columnId) => {
                  if (!editingBoard || editingBoardIndex === -1) return;
                  setPendingColumnNavigation({
                    boardIndex: editingBoardIndex,
                    columnId,
                  });
                  setEditingBoardId(null);
                }}
              />
            )}
        </AnimatePresence>
      </motion.main>
    </AnimatePresence>
  );
}
