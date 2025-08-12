import { useMemo, useState } from "react";
import TrashIcon from "../icons/TrashIcon";
import { Id, Task, TaskPriority } from "../types";

interface Props {
  task: Task;
  deleteTask: (id: Id) => void;
  updateTask: (id: Id, updates: Partial<Task>) => void;
}
function TaskCard({ task, deleteTask, updateTask }: Props) {
  const [mouseIsOver, setMouseIsOver] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [labelInput, setLabelInput] = useState("");

  const toggleEditMode = () => {
    setEditMode((prev) => !prev);
    setMouseIsOver(false);
  };

  const priorityBg = useMemo(() => {
    switch (task.priority) {
      case "high":
        return "bg-red-600";
      case "medium":
        return "bg-yellow-600";
      default:
        return "bg-green-600";
    }
  }, [task.priority]);

  if (editMode) {
    return (
      <div
        className="bg-mainBackgroundColor p-2.5 h-[200px] 
        min-h-[200px] items-center flex text-left rounded-xl
        hover:ring-2 hover:ring-inset hover:ring-rose-500
        cursor-grab relative"
      >
        <div className="flex flex-col gap-2 w-full h-full">
          <textarea
            className="h-[80px] w-full resize-none border-none rounded bg-transparent
            text-white focus:outline-none"
            value={task.content}
            autoFocus
            placeholder="Task content here"
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.ctrlKey) toggleEditMode();
            }}
            onChange={(e) => updateTask(task.id, { content: e.target.value })}
          ></textarea>

          <div className="flex items-center gap-2">
            <label className="text-sm opacity-80">Priority:</label>
            <select
              className="bg-columnBackgroundColor rounded px-2 py-1 text-white"
              value={task.priority}
              onChange={(e) =>
                updateTask(task.id, {
                  priority: e.target.value as TaskPriority
                })
              }
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <label className="text-sm opacity-80 ml-3">Due:</label>
            <input
              type="date"
              className="bg-columnBackgroundColor rounded px-2 py-1 text-white"
              value={task.dueDate ?? ""}
              onChange={(e) =>
                updateTask(task.id, { dueDate: e.target.value || undefined })
              }
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {task.labels.map((lbl, idx) => (
              <span
                key={idx}
                className="text-xs bg-blue-700/50 border border-blue-500 rounded px-2 py-0.5"
              >
                {lbl}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              className="flex-1 bg-columnBackgroundColor rounded px-2 py-1 text-white"
              placeholder="Add label and press Enter"
              value={labelInput}
              onChange={(e) => setLabelInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && labelInput.trim()) {
                  const next = Array.from(
                    new Set([...(task.labels || []), labelInput.trim()])
                  );
                  updateTask(task.id, { labels: next });
                  setLabelInput("");
                }
              }}
            />
            {task.labels.length > 0 && (
              <button
                className="text-xs px-2 py-1 rounded border border-columnBackgroundColor hover:bg-columnBackgroundColor text-white"
                onClick={() => updateTask(task.id, { labels: [] })}
              >
                Clear Labels
              </button>
            )}
          </div>

          <div className="flex justify-between items-center mt-auto">
            <button
              className="text-xs px-3 py-1 rounded bg-green-600 hover:bg-green-700 text-white"
              onClick={toggleEditMode}
            >
              Save
            </button>
            <button
              className="text-xs px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white"
              onClick={() => deleteTask(task.id)}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={toggleEditMode}
      className="bg-mainBackgroundColor p-2.5 h-[100px] 
    min-h-[100px] items-center flex text-left rounded-xl
    hover:ring-2 hover:ring-inset hover:ring-rose-500
    cursor-grab relative"
      onMouseEnter={() => {
        setMouseIsOver(true);
      }}
      onMouseLeave={() => {
        setMouseIsOver(false);
      }}
    >
      <div className="flex flex-col gap-1 w-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block w-2 h-2 rounded-full ${priorityBg}`}
            ></span>
            <span className="font-medium">{task.content}</span>
          </div>
          {task.dueDate && (
            <span className="text-xs opacity-80">{task.dueDate}</span>
          )}
        </div>
        {task.labels.length > 0 && (
          <div className="flex items-center gap-1 flex-wrap">
            {task.labels.map((lbl, idx) => (
              <span
                key={idx}
                className="text-[10px] bg-blue-700/50 border border-blue-500 rounded px-1 py-[1px]"
              >
                {lbl}
              </span>
            ))}
          </div>
        )}
      </div>
      {mouseIsOver && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteTask(task.id);
          }}
          className="stroke-white absolute right-4 top-1/2
    -translate-y-1/2 bg-columnBackgroundColor p-2 rounded
    opacity-60 hover:opacity-100
    "
        >
          <TrashIcon />
        </button>
      )}
    </div>
  );
}

export default TaskCard;
