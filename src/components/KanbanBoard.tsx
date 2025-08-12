import { useMemo, useState, useEffect } from "react";
import PlusIcon from "../icons/PlusIcon";
import { Column, Id, Task } from "../types";
import CalendarView from "./CalendarView.tsx";
import ColumnContainer from "./ColumnContainer";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import { arrayMove, SortableContext } from "@dnd-kit/sortable";
import { createPortal } from "react-dom";

function KanbanBoard() {
  const [columns, setColumns] = useState<Column[]>(() => {
    const saved = localStorage.getItem("kanban-columns");
    return saved ? JSON.parse(saved) : [];
  });
  const columnsId = useMemo(() => columns.map((col) => col.id), [columns]);

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("kanban-tasks");
    const parsed: any[] = saved ? JSON.parse(saved) : [];
    // Normalize legacy tasks to include new fields
    return parsed.map(
      (t) =>
        ({
          priority: "medium",
          labels: [],
          ...t
        } as Task)
    );
  });

  const [activeColumn, setActiveColumn] = useState<Column | null>(null);
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  // const [users] = useState<User[]>([
  //   { id: 1, username: "nabin", name: "Nabin", email: "nabin@example.com" },
  //   { id: 2, username: "sita", name: "Sita" },
  //   { id: 3, username: "ram", name: "Ram" }
  // ]);

  // Cross-tab realtime sync using BroadcastChannel
  useEffect(() => {
    const channel = new BroadcastChannel("flowboard-sync");
    const handler = (ev: MessageEvent) => {
      if (!ev?.data) return;
      const { type, payload } = ev.data as { type: string; payload: any };
      if (type === "tasks:update") setTasks(payload);
      if (type === "columns:update") setColumns(payload);
    };
    channel.addEventListener("message", handler);
    return () => channel.removeEventListener("message", handler);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 300
      }
    })
  );

  // Save columns to localStorage whenever columns change
  useEffect(() => {
    localStorage.setItem("kanban-columns", JSON.stringify(columns));
  }, [columns]);

  // Save tasks to localStorage whenever tasks change and broadcast
  useEffect(() => {
    localStorage.setItem("kanban-tasks", JSON.stringify(tasks));
    try {
      const channel = new BroadcastChannel("flowboard-sync");
      channel.postMessage({ type: "tasks:update", payload: tasks });
      channel.close();
    } catch {}
  }, [tasks]);

  return (
    <div
      className="m-auto flex min-h-screen w-full items-center overflow-x-auto overflow-y-hidden px-[40px] 
    "
    >
      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <div className="m-auto flex gap-4">
          <div className="flex gap-4">
            <SortableContext items={columnsId}>
              {columns.map((col) => (
                <ColumnContainer
                  key={col.id}
                  column={col}
                  deleteColumn={deleteColumn}
                  updateColumn={updateColumn}
                  createTask={createTask}
                  deleteTask={deleteTask}
                  updateTask={updateTask}
                  tasks={tasks.filter((task) => task.columnId === col.id)}
                  // users={users}
                />
              ))}
            </SortableContext>
          </div>
          <button
            onClick={() => {
              createNewColumn();
            }}
            className="h-[60px] w-[350px] cursor-pointer rounded-lg bg-mainBackgroundColor
        border-2 border-columnBackgroundColor p-4
         ring-rose-500 hover:ring-2 flex gap-2
         "
          >
            <PlusIcon />
            Add column
          </button>
          <button
            onClick={() => setShowCalendar(true)}
            className="h-[60px] w-[200px] cursor-pointer rounded-lg bg-mainBackgroundColor
        border-2 border-columnBackgroundColor p-4
         ring-rose-500 hover:ring-2 flex gap-2"
          >
            Calendar
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("kanban-columns");
              localStorage.removeItem("kanban-tasks");
              setColumns([]);
              setTasks([]);
            }}
            className="h-[60px] w-[200px] cursor-pointer rounded-lg bg-red-600
        border-2 border-red-700 p-4
         hover:bg-red-700 flex gap-2
         "
          >
            Reset Board
          </button>
        </div>
        {createPortal(
          <DragOverlay>
            {activeColumn && (
              <ColumnContainer
                column={activeColumn}
                deleteColumn={deleteColumn}
                updateColumn={updateColumn}
                deleteTask={deleteTask}
                updateTask={updateTask}
                createTask={createTask}
                tasks={tasks.filter(
                  (task) => task.columnId === activeColumn.id
                )}
              />
            )}
          </DragOverlay>,
          document.body
        )}
      </DndContext>
      {showCalendar && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-mainBackgroundColor border-2 border-columnBackgroundColor rounded-lg w-[90vw] max-w-5xl max-h-[90vh] overflow-auto p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Calendar</h2>
              <button
                className="px-3 py-1 rounded border border-columnBackgroundColor hover:bg-columnBackgroundColor"
                onClick={() => setShowCalendar(false)}
              >
                Close
              </button>
            </div>
            {/* Calendar view component injected here */}
            <CalendarView tasks={tasks} />
          </div>
        </div>
      )}
    </div>
  );
  function createTask(columnId: Id) {
    const newTask: Task = {
      id: generateId(),
      columnId,
      content: `Task ${tasks.length + 1}`,
      priority: "medium",
      labels: [],
      dueDate: undefined
    };
    setTasks([...tasks, newTask]);
  }
  function deleteTask(id: Id) {
    const newTasks = tasks.filter((task) => task.id !== id);
    setTasks(newTasks);
  }

  function updateTask(id: Id, updates: Partial<Task>) {
    const newTasks = tasks.map((task) => {
      if (task.id !== id) return task;
      return { ...task, ...updates };
    });
    setTasks(newTasks);
  }

  function createNewColumn() {
    const columnToAdd: Column = {
      id: generateId(),
      title: `Column ${columns.length + 1}`
    };
    setColumns([...columns, columnToAdd]);
  }
  function deleteColumn(id: Id) {
    const filterColumns = columns.filter((col) => col.id !== id);
    setColumns(filterColumns);

    // Also delete all tasks associated with this column
    const filterTasks = tasks.filter((task) => task.columnId !== id);
    setTasks(filterTasks);
  }
  function updateColumn(id: Id, title: string) {
    const newColumns = columns.map((col) => {
      if (col.id !== id) return col;
      return { ...col, title };
    });

    setColumns(newColumns);
  }

  function onDragStart(event: DragStartEvent) {
    console.log("DRAG START", event);
    if (event.active.data.current?.type === "Column") {
      setActiveColumn(event.active.data.current.column);
      return;
    }
  }
  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeColumnId = active.id;
    const overColumnId = over.id;

    if (activeColumnId === overColumnId) return;

    setColumns((columns) => {
      const activeColumnIndex = columns.findIndex(
        (col) => col.id === activeColumnId
      );
      const overColumnIndex = columns.findIndex(
        (col) => col.id === overColumnId
      );
      const newColumns = arrayMove(columns, activeColumnIndex, overColumnIndex);
      return newColumns;
    });
  }
}

function generateId() {
  return Math.floor(Math.random() * 10000) + Date.now();
}

export default KanbanBoard;
