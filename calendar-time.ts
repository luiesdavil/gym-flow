// Dates are local calendar days, not UTC dates; existing journal keys remain unchanged.
export function localDay(now: Date): string {
 return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
}

// null means follow today. An explicitly selected day stays pinned across midnight.
export function calendarSelection(day: string, today: string): string | null {
 return day===today?null:day;
}
export function visibleDay(today: string, pinned: string|null): string {
 return pinned??today;
}

// Check precisely at local midnight, and at least once a minute to detect clock/timezone changes.
export function nextDayCheckDelay(now: Date): number {
 const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,0,0);
 return Math.max(50,Math.min(60_000,midnight.getTime()-now.getTime()+50));
}
