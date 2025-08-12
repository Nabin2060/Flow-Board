import { useMemo, useState } from "react";
import { Task } from "../types";

type Props = {
  tasks: Task[];
};

// Simple monthly calendar view showing tasks by due date
export default function CalendarView({ tasks }: Props) {
  const [current, setCurrent] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const monthInfo = useMemo(() => {
    const year = current.getFullYear();
    const month = current.getMonth();
    const firstDay = new Date(year, month, 1);
    const startWeekday = firstDay.getDay(); // 0-6
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { date?: Date; day?: number; tasks: Task[] }[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push({ tasks: [] });

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const iso = date.toISOString().slice(0, 10);
      const due = tasks.filter((t) => t.dueDate === iso);
      cells.push({ date, day: d, tasks: due });
    }
    // pad to full weeks
    while (cells.length % 7 !== 0) cells.push({ tasks: [] });

    const title = current.toLocaleString(undefined, {
      month: "long",
      year: "numeric"
    });
    return { cells, title };
  }, [current, tasks]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <button
          className="px-3 py-1 rounded border border-columnBackgroundColor hover:bg-columnBackgroundColor"
          onClick={() =>
            setCurrent((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
          }
        >
          Prev
        </button>
        <h3 className="text-lg font-semibold">{monthInfo.title}</h3>
        <button
          className="px-3 py-1 rounded border border-columnBackgroundColor hover:bg-columnBackgroundColor"
          onClick={() =>
            setCurrent((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
          }
        >
          Next
        </button>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {monthInfo.cells.map((cell, idx) => (
          <div
            key={idx}
            className="min-h-[100px] border border-columnBackgroundColor rounded p-2"
          >
            {cell.day && (
              <div className="text-xs opacity-80 mb-1">{cell.day}</div>
            )}
            <div className="flex flex-col gap-1">
              {cell.tasks.map((t) => (
                <div
                  key={String(t.id)}
                  className="text-[11px] truncate px-2 py-1 rounded bg-columnBackgroundColor"
                  title={t.content}
                >
                  {t.content}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
