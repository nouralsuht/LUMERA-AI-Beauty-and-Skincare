export type ReminderNotification = {
  id: string;
  kind: "morning" | "evening" | "water";
  createdAt: number;
  read: boolean;
};

export const notificationEvent = "lumera:reminder-notifications";

export function notificationKey(userId: string) {
  return "lumera:reminder-notifications:" + userId;
}

export function readNotifications(userId: string): ReminderNotification[] {
  try {
    const items: unknown = JSON.parse(localStorage.getItem(notificationKey(userId)) ?? "[]");
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export function writeNotifications(userId: string, items: ReminderNotification[]) {
  const latest = items.slice(0, 30);
  try {
    localStorage.setItem(notificationKey(userId), JSON.stringify(latest));
  } catch {
    // The open inbox can still receive the update if storage is unavailable.
  }
  window.dispatchEvent(new CustomEvent(notificationEvent, { detail: { userId, items: latest } }));
}
