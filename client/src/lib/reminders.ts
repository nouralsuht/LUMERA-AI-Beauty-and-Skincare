import type { ReminderSettings } from "@workspace/api-client-react";

const week = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

export function reminderDays(settings: ReminderSettings) {
  return settings.days ?? [1, 2, 3, 4, 5, 6, 7];
}

export function reminderClock(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short",
  }).formatToParts(now);
  const part = (key: Intl.DateTimeFormatPartTypes) => parts.find(({ type }) => type === key)?.value ?? "";
  return {
    date: part("year") + "-" + part("month") + "-" + part("day"),
    hhmm: part("hour") + ":" + part("minute"),
    weekday: week.indexOf(part("weekday").slice(0, 2).toUpperCase()) + 1,
  };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function esc(s: string) {
  return s.replace(/[\\,;]/g, (m) => "\\" + m);
}

function toMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function waterTimes(r: ReminderSettings): string[] {
  if (!r.waterEnabled) return [];
  const out: string[] = [];
  const start = toMin(r.morningTime);
  const end = Math.max(start, toMin(r.eveningTime));
  for (let t = start + r.waterInterval; t < end; t += r.waterInterval) out.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
  return out;
}

export function buildIcs(r: ReminderSettings, labels: { morning: string; evening: string; water: string }) {
  const now = new Date();
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}00Z`;
  const clock = reminderClock(now, r.timezone);
  const days = reminderDays(r);
  const next = new Date(clock.date + "T00:00:00Z");
  const offset = Math.min(...days.map((day) => (day - clock.weekday + 7) % 7));
  next.setUTCDate(next.getUTCDate() + offset);
  const day = next.toISOString().slice(0, 10).replaceAll("-", "");
  const events: Array<[string, string]> = [
    [r.morningTime, labels.morning],
    [r.eveningTime, labels.evening],
    ...waterTimes(r).map((t) => [t, labels.water] as [string, string]),
  ];
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LUMERA//Reminders//EN", "CALSCALE:GREGORIAN"];
  events.forEach(([t, title], i) => {
    const [h, m] = t.split(":");
    lines.push(
      "BEGIN:VEVENT",
      `UID:lumera-${i}-${stamp}@lumera`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=${r.timezone}:${day}T${h}${m}00`,
      "DURATION:PT10M",
      `RRULE:FREQ=WEEKLY;BYDAY=${days.map((day) => week[day - 1]).join(",")}`,
      `SUMMARY:${esc(title)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc(title)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
