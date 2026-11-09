import { formatDay, monthGrid, type MonthRef } from "@/lib/events/calendar";
import type { CircleEvent } from "@/lib/events/types";

type Props = { month: MonthRef; events: CircleEvent[]; today: string; selected: string | null; onPick: (date: string) => void };

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const WEEKDAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Monday-first month grid. Days with events are buttons that filter the timeline. */
export default function MonthCalendar({ month, events, today, selected, onPick }: Props) {
  const counts = new Map<string, number>();
  for (const e of events) counts.set(e.date, (counts.get(e.date) ?? 0) + 1);

  return (
    <div className="ecal-grid" role="group" aria-label="Pick a day with events">
      {WEEKDAYS.map((d, i) => <span key={i} className="ecal-dow" aria-hidden="true" title={WEEKDAY_NAMES[i]}>{d}</span>)}
      {monthGrid(month).map(({ date, inMonth }) => {
        const n = counts.get(date) ?? 0;
        const label = Number(date.slice(8));
        const cls = ["ecal-day", inMonth ? "" : "out", date === today ? "today" : "", n ? "has" : "", selected === date ? "selected" : ""].filter(Boolean).join(" ");
        if (!n) return <span key={date} className={cls} aria-hidden="true">{label}</span>;
        const { day, weekday } = formatDay(date);
        return (
          <button key={date} className={cls} aria-pressed={selected === date} aria-label={`${weekday} ${day}: ${n} event${n > 1 ? "s" : ""}`} onClick={() => onPick(date)}>
            {label}
          </button>
        );
      })}
    </div>
  );
}
