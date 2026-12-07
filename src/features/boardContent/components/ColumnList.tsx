import React, { useState } from "react";

import { useSharedProvider } from "../../../shared/context/useSharedProvider";
import { type Column } from "../model/boardTypes";

import { AnimatePresence, motion } from "framer-motion";

import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import AssignmentAddIcon from "@mui/icons-material/AssignmentAdd";
import EditIcon from "@mui/icons-material/Edit";

import TodoList from "./TodoList";
import ColumnEditModal from "./Modals/ColumnEditModal";

export type ColumnListProps = {
  columns: Column[];
  setColumns: React.Dispatch<React.SetStateAction<Column[]>>;
  currentBoardId: string;
  openColumnId?: string | null;
};

const columnStyle =
  "text-white bg-white/20 backdrop-blur-md border-1 border-zinc-400 rounded-lg lg:ml-10 ml-5 flex ";
const grab = "flex justify-center rotate-90";

const ColumnList = React.memo(function ColumnList({
  columns,
  setColumns,
  currentBoardId,
  openColumnId,
}: ColumnListProps) {
  const { searchColumn, boards, setBoards } = useSharedProvider();
  const columnElements = React.useRef(new Map<string, HTMLDivElement>());
  const [editingColumnId, setEditingColumnId] = useState<string | null>(null);
  const [newColumnDraft, setNewColumnDraft] = useState<Column | null>(null);
  const [todoEditRequest, setTodoEditRequest] = useState<{
    columnId: string;
    todoId: string;
  } | null>(null);
  const [pendingTodoEditRequest, setPendingTodoEditRequest] = useState<{
    columnId: string;
    todoId: string;
  } | null>(null);
  const editingColumn =
    newColumnDraft ?? columns.find((column) => column.id === editingColumnId);

  React.useEffect(() => {
    if (!searchColumn) return;
    const target = columnElements.current.get(searchColumn);
    if (!target) return;

    const frame = requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
      target.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [columns, searchColumn]);

  React.useEffect(() => {
    if (
      !openColumnId ||
      !columns.some((column) => column.id === openColumnId)
    ) {
      return;
    }
    setNewColumnDraft(null);
    setTodoEditRequest(null);
    setEditingColumnId(openColumnId);
  }, [columns, openColumnId]);

  const handleTodoEditRequestHandled = React.useCallback(
    (columnId: string, todoId: string) => {
      setTodoEditRequest((currentRequest) =>
        currentRequest?.columnId === columnId &&
        currentRequest.todoId === todoId
          ? null
          : currentRequest,
      );
    },
    [],
  );

  const addColumn = () => {
    setEditingColumnId(null);
    setTodoEditRequest(null);
    setNewColumnDraft({
      id: Date.now().toString(),
      name: "",
      todos: [],
      createdAt: new Date().toISOString(),
    });
  };

  const saveColumnName = (name: string) => {
    if (newColumnDraft) {
      setColumns((currentColumns) => [
        ...currentColumns,
        { ...newColumnDraft, name },
      ]);
    } else if (editingColumnId) {
      setColumns((currentColumns) =>
        currentColumns.map((column) =>
          column.id === editingColumnId ? { ...column, name } : column,
        ),
      );
    } else {
      return;
    }

    setEditingColumnId(null);
    setNewColumnDraft(null);
    setTodoEditRequest(null);
  };

  const deleteColumn = () => {
    if (!editingColumnId) return;
    setColumns((currentColumns) =>
      currentColumns.filter((column) => column.id !== editingColumnId),
    );
    setEditingColumnId(null);
    setNewColumnDraft(null);
    setTodoEditRequest(null);
  };

  const moveColumnToBoard = (targetBoardId: string, name: string) => {
    if (!editingColumnId || targetBoardId === currentBoardId) return;

    setBoards((currentBoards) => {
      const sourceBoard = currentBoards.find(
        (board) => board.id === currentBoardId,
      );
      const targetBoard = currentBoards.find(
        (board) => board.id === targetBoardId,
      );
      const columnToMove = sourceBoard?.lists.find(
        (column) => column.id === editingColumnId,
      );
      if (!sourceBoard || !targetBoard || !columnToMove) return currentBoards;

      return currentBoards.map((board) => {
        if (board.id === currentBoardId) {
          return {
            ...board,
            lists: board.lists.filter(
              (column) => column.id !== editingColumnId,
            ),
          };
        }
        if (board.id === targetBoardId) {
          return {
            ...board,
            lists: [...board.lists, { ...columnToMove, name }],
          };
        }
        return board;
      });
    });

    setEditingColumnId(null);
    setNewColumnDraft(null);
    setTodoEditRequest(null);
  };

  const cancelColumnEdit = () => {
    setEditingColumnId(null);
    setNewColumnDraft(null);
    setTodoEditRequest(null);
  };

  // drag and drop functionality
  const handleOnDragEnd = (result: import("@hello-pangea/dnd").DropResult) => {
    const destination = result.destination;
    if (!destination) return;

    if (result.type === "COLUMN") {
      setColumns((currentColumns) => {
        const items = Array.from(currentColumns);
        const [reorderedItem] = items.splice(result.source.index, 1);
        if (!reorderedItem) return currentColumns;
        items.splice(destination.index, 0, reorderedItem);
        return items;
      });
      return;
    }

    if (result.type !== "TODO") return;

    setColumns((currentColumns) => {
      const sourceColumn = currentColumns.find(
        (column) => column.id === result.source.droppableId,
      );
      const destinationColumn = currentColumns.find(
        (column) => column.id === destination.droppableId,
      );
      if (!sourceColumn || !destinationColumn) return currentColumns;

      const sourceTodos = [...sourceColumn.todos];
      const [movedTodo] = sourceTodos.splice(result.source.index, 1);
      if (!movedTodo) return currentColumns;

      if (sourceColumn.id === destinationColumn.id) {
        sourceTodos.splice(destination.index, 0, movedTodo);
        return currentColumns.map((column) =>
          column.id === sourceColumn.id
            ? { ...column, todos: sourceTodos }
            : column,
        );
      }

      const destinationTodos = [...destinationColumn.todos];
      destinationTodos.splice(destination.index, 0, movedTodo);

      return currentColumns.map((column) => {
        if (column.id === sourceColumn.id) {
          return { ...column, todos: sourceTodos };
        }
        if (column.id === destinationColumn.id) {
          return { ...column, todos: destinationTodos };
        }
        return column;
      });
    });
  };

  return (
    <div className="lg:mt-10 mt-10 flex flex-row">
      <DragDropContext onDragEnd={handleOnDragEnd}>
        <Droppable droppableId="column" direction="horizontal" type="COLUMN">
          {(provided) => (
            <section
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="flex flex-row items-start overflow-visible"
            >
              <AnimatePresence>
                {columns.map((column, index) => (
                  <Draggable
                    key={column.id}
                    draggableId={String(column.id)}
                    index={index}
                  >
                    {(provided) => (
                      <motion.div
                        key={column.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                        >
                          <div
                            ref={(element) => {
                              if (element) {
                                columnElements.current.set(column.id, element);
                              } else {
                                columnElements.current.delete(column.id);
                              }
                            }}
                            className={` ${columnStyle} w-[200px] sm:w-[220px] lg:w-[272px] flex-col p-3 ${
                              column.id === searchColumn
                                ? "border-sky-200 bg-sky-300/15 shadow-[0_0_24px_rgba(56,189,248,0.22)] ring-2 ring-sky-300/60"
                                : ""
                            } transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300`}
                            tabIndex={
                              column.id === searchColumn ? -1 : undefined
                            }
                          >
                            <div className="flex flex-row min-w-0 items-center justify-between">
                              <h2 className="min-w-0 flex-1 truncate font-sans text-base font-medium text-white lg:text-lg">
                                {column.name}
                              </h2>
                              <button
                                type="button"
                                onClick={() => {
                                  setNewColumnDraft(null);
                                  setTodoEditRequest(null);
                                  setEditingColumnId(column.id);
                                }}
                                aria-label={`Open column: ${column.name || "Untitled"}`}
                                title="Open column"
                                className="flex items-center justify-center scale-95  cursor-pointer rounded p-1 text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-white"
                              >
                                <EditIcon fontSize="small" />
                              </button>
                            </div>
                            <TodoList
                              columnId={column.id}
                              todos={column.todos}
                              todoEditRequestId={
                                todoEditRequest?.columnId === column.id
                                  ? todoEditRequest.todoId
                                  : null
                              }
                              onTodoEditRequestHandled={
                                handleTodoEditRequestHandled
                              }
                              setTodos={(todoUpdate) => {
                                setColumns((currentColumns) =>
                                  currentColumns.map((currentColumn) =>
                                    currentColumn.id === column.id
                                      ? {
                                          ...currentColumn,
                                          todos:
                                            typeof todoUpdate === "function"
                                              ? todoUpdate(currentColumn.todos)
                                              : todoUpdate,
                                        }
                                      : currentColumn,
                                  ),
                                );
                              }}
                            />
                            <div className={grab}>
                              <span
                                {...provided.dragHandleProps}
                                className="cursor-grab"
                              >
                                {" "}
                                <DragIndicatorIcon />{" "}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </Draggable>
                ))}
              </AnimatePresence>
              {provided.placeholder}
              <button
                onClick={addColumn}
                className="bg-white/20 backdrop-blur-md border-1 border-zinc-400 text-white font-semibold bg-opa active:scale-90 lg:w-40 lg:h-11 w-34 h-9 rounded-md lg:text-base text-sm flex items-center justify-center cursor-pointer transition-all lg:mx-10 mx-5 flex-none z-0"
              >
                <span className="mr-2"> Add a column </span>
                <AssignmentAddIcon className="scale-90 lg:scale-100" />
              </button>
            </section>
          )}
        </Droppable>
      </DragDropContext>
      <AnimatePresence
        onExitComplete={() => {
          if (!pendingTodoEditRequest) return;
          setTodoEditRequest(pendingTodoEditRequest);
          setPendingTodoEditRequest(null);
        }}
      >
        {editingColumn && (
          <ColumnEditModal
            key={editingColumn.id}
            column={editingColumn}
            isCreating={newColumnDraft !== null}
            onSave={saveColumnName}
            onDelete={deleteColumn}
            onCancel={cancelColumnEdit}
            boardsToMove={boards.filter((board) => board.id !== currentBoardId)}
            onMove={moveColumnToBoard}
            onEditTodo={(todoId) => {
              setPendingTodoEditRequest({
                columnId: editingColumn.id,
                todoId,
              });
              setEditingColumnId(null);
              setNewColumnDraft(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
});
export default ColumnList;
