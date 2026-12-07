import React, { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";

import AddIcon from "@mui/icons-material/Add";
import DoneOutlineIcon from "@mui/icons-material/DoneOutline";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { Draggable, Droppable } from "@hello-pangea/dnd";
import type {
  DraggableProvided,
  DraggableStateSnapshot,
} from "@hello-pangea/dnd";

import { Button } from "../../../shared/components/ui/button";
import { Textarea } from "../../../shared/components/ui/textarea";

import TodoEditModal from "./Modals/TodoEditModal";

import { type Todo } from "../model/boardTypes";

type TodoListProps = {
  columnId: string;
  todos: Todo[];
  setTodos: React.Dispatch<React.SetStateAction<Todo[]>>;
  todoEditRequestId: string | null;
  onTodoEditRequestHandled: (columnId: string, todoId: string) => void;
};

type TodoListMode =
  | { type: "idle" }
  | { type: "adding" }
  | {
      type: "editing";
      todoId: string;
      value: string;
      createdAt: string;
      lastModifiedAt?: string;
      completedAt?: string;
    };

type TodoRowProps = {
  item: Todo;
  provided: DraggableProvided;
  snapshot: DraggableStateSnapshot;
  onEdit: () => void;
  onToggle: () => void;
};

function TodoRow({ item, provided, snapshot, onEdit, onToggle }: TodoRowProps) {
  return (
    <li
      ref={provided.innerRef}
      {...provided.draggableProps}
      className={`relative mt-1.5 flex h-7.5 w-full items-center gap-3 rounded-md bg-zinc-300 py-1 pl-3 text-black ${
        snapshot.isDragging ? "z-20 opacity-80 shadow-lg" : ""
      }`}
    >
      <div className="relative flex w-full min-w-0 flex-row items-center justify-between">
        <button
          type="button"
          aria-label={`Edit ${item.text}`}
          onClick={onEdit}
          className="absolute inset-0 z-0 rounded bg-transparent p-0 focus-visible:outline focus-visible:outline-offset-[-2px] focus-visible:outline-white cursor-pointer"
        />
        <label className="relative z-10 inline-flex shrink-0 cursor-pointer items-center">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={item.done}
            onChange={onToggle}
          />
          <div
            className={`w-[19px] h-[19px] rounded-full border-2 mr-2 flex items-center justify-center ${
              item.done ? "bg-lime-600 border-none" : "border-black"
            } transition-all`}
          >
            <DoneOutlineIcon
              className={`hidden scale-53 ${
                item.done ? "text-black" : "text-zinc-300"
              }`}
            />
          </div>
        </label>
        <span
          className={`pointer-events-none relative z-10 min-w-0 flex-1 truncate text-left lg:text-base text-sm mr-2 ${
            item.done ? "line-through text-gray-400" : ""
          }`}
        >
          {item.text}
        </span>
        <button
          type="button"
          {...provided.dragHandleProps}
          aria-label={`Move ${item.text}`}
          title="Drag to move"
          className="relative z-10 flex shrink-0 cursor-grab items-center justify-center text-zinc-600 active:cursor-grabbing"
        >
          <DragIndicatorIcon fontSize="small" />
        </button>
      </div>
    </li>
  );
}

export default function TodoList({
  columnId,
  todos,
  setTodos,
  todoEditRequestId,
  onTodoEditRequestHandled,
}: TodoListProps) {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<TodoListMode>({ type: "idle" });

  useEffect(() => {
    if (!todoEditRequestId) return;

    const todo = todos.find((item) => item.id === todoEditRequestId);
    if (todo) {
      setMode({
        type: "editing",
        todoId: todo.id,
        value: todo.text,
        createdAt: todo.createdAt,
        lastModifiedAt: todo.lastModifiedAt,
        completedAt: todo.completedAt,
      });
    }
    onTodoEditRequestHandled(columnId, todoEditRequestId);
  }, [columnId, onTodoEditRequestHandled, todoEditRequestId, todos]);

  const addTodo = () => {
    if (mode.type !== "adding" || input.trim() === "") return;
    setTodos((currentTodos) => [
      ...currentTodos,
      {
        id: crypto.randomUUID(),
        text: input,
        done: false,
        createdAt: new Date().toISOString(),
      },
    ]);
    setInput("");
    setMode({ type: "idle" });
  };

  const removeTodo = (id: string) => {
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id));
    setMode({ type: "idle" });
  };

  const saveTodoEdit = () => {
    if (mode.type !== "editing" || mode.value.trim() === "") return;
    const lastModifiedAt = new Date().toISOString();
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === mode.todoId
          ? {
              ...todo,
              text: mode.value,
              lastModifiedAt:
                todo.text === mode.value ? todo.lastModifiedAt : lastModifiedAt,
            }
          : todo,
      ),
    );
    setMode({ type: "idle" });
  };

  const openTodoEditor = (todo: Todo) => {
    setMode({
      type: "editing",
      todoId: todo.id,
      value: todo.text,
      createdAt: todo.createdAt,
      lastModifiedAt: todo.lastModifiedAt,
      completedAt: todo.completedAt,
    });
  };

  const toggleDone = (id: string) => {
    const changedAt = new Date().toISOString();
    setTodos((currentTodos) =>
      currentTodos.map((todo) => {
        if (todo.id !== id) return todo;
        const done = !todo.done;
        return {
          ...todo,
          done,
          completedAt: done ? changedAt : undefined,
        };
      }),
    );
    if (mode.type === "adding") setMode({ type: "idle" });
  };

  return (
    <div className="flex flex-col">
      <Droppable
        droppableId={columnId}
        direction="vertical"
        type="TODO"
        renderClone={(provided, snapshot, rubric) => {
          const item = todos[rubric.source.index];
          if (!item) return null;

          return (
            <TodoRow
              item={item}
              provided={provided}
              snapshot={snapshot}
              onEdit={() => openTodoEditor(item)}
              onToggle={() => toggleDone(item.id)}
            />
          );
        }}
      >
        {(provided, snapshot) => (
          <ul
            {...provided.droppableProps}
            ref={provided.innerRef}
            className={`flex min-h-6 flex-col ${
              todos.length > 0 ? "mt-3 mb-5" : ""
            } ${snapshot.isDraggingOver ? "rounded-md bg-white/5" : ""}`}
          >
            {todos.map((item, index) => (
              <Draggable
                key={item.id}
                draggableId={`todo-${columnId}-${item.id}`}
                index={index}
              >
                {(provided, snapshot) => (
                  <TodoRow
                    item={item}
                    provided={provided}
                    snapshot={snapshot}
                    onEdit={() => openTodoEditor(item)}
                    onToggle={() => toggleDone(item.id)}
                  />
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </ul>
        )}
      </Droppable>

      {mode.type === "adding" ? (
        <div>
          <Textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="h-20 max-h-screen resize-none rounded-lg border-1 border-zinc-200  bg-black py-1.5 pl-2 text-base text-white placeholder:text-gray-400  focus-visible:ring-white focus-visible:ring-offset-0"
            placeholder="Add a new todo..."
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTodo();
              }
            }}
          />
          <div className="flex flex-row justify-center my-3 gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMode({ type: "idle" })}
              className="flex-1"
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={addTodo}
              className="flex-1"
            >
              Submit
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setMode({ type: "adding" })}
          className={` ${todos.length === 0 ? "mt-1" : ""} font-bold text-white text-sm flex items-center gap-1.5 hover:bg-black active:bg-zinc-800 pl-2 rounded-sm py-1 transition-all cursor-pointer mb-3 opacity-60 hover:opacity-100`}
        >
          <AddIcon />
          Add Todo
        </button>
      )}
      <AnimatePresence>
        {mode.type === "editing" && (
          <TodoEditModal
            key={mode.todoId}
            value={mode.value}
            createdAt={mode.createdAt}
            lastModifiedAt={mode.lastModifiedAt}
            completedAt={mode.completedAt}
            onChange={(value) =>
              setMode((currentMode) =>
                currentMode.type === "editing"
                  ? { ...currentMode, value }
                  : currentMode,
              )
            }
            onSave={saveTodoEdit}
            onDelete={() => removeTodo(mode.todoId)}
            onCancel={() => setMode({ type: "idle" })}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
