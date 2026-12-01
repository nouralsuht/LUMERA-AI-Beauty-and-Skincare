import { useEffect, useState } from "react";
import { AlarmClock, Bell, Droplets } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useI18n } from "@/lib/i18n";
import {
  notificationEvent, notificationKey, readNotifications, writeNotifications,
  type ReminderNotification,
} from "@/lib/reminder-notifications";

export function NotificationBell({ userId }: { userId: string }) {
  const { tr, lang } = useI18n();
  const [items, setItems] = useState(() => readNotifications(userId));

  useEffect(() => {
    const onUpdate = (event: Event) => {
      const { detail } = event as CustomEvent<{ userId: string; items: ReminderNotification[] }>;
      if (detail.userId === userId) setItems(detail.items);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === notificationKey(userId)) setItems(readNotifications(userId));
    };
    window.addEventListener(notificationEvent, onUpdate);
    window.addEventListener("storage", onStorage);
    setItems(readNotifications(userId));
    return () => {
      window.removeEventListener(notificationEvent, onUpdate);
      window.removeEventListener("storage", onStorage);
    };
  }, [userId]);

  const unread = items.some((item) => !item.read);
  const labels = {
    morning: tr("Morning routine", "روتين الصباح"),
    evening: tr("Evening routine", "روتين المساء"),
    water: tr("Time to drink water", "وقت شرب المي"),
  };
  const date = new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeStyle: "short" });

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" aria-label={unread ? tr("Notifications, unread", "إشعارات غير مقروءة") : tr("Notifications", "الإشعارات")} className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-transparent text-primary hover:text-[var(--rose)] focus-visible:outline-2 focus-visible:outline-ring">
          <Bell className="h-5 w-5" aria-hidden />
          {unread && <span className="absolute end-1 top-1 h-1.5 w-1.5 rounded-full bg-[var(--rose)]" aria-hidden />}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10} className="w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg text-primary">{tr("Notifications", "الإشعارات")}</h2>
          {unread && <button type="button" className="text-xs text-primary underline-offset-4 hover:underline" onClick={() => writeNotifications(userId, items.map((item) => ({ ...item, read: true })))}>{tr("Mark all as read", "تحديد الكل كمقروء")}</button>}
        </div>
        {items.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">{tr("No notifications yet.", "ما في إشعارات بعد.")}</p>
        ) : (
          <ul className="mt-2 max-h-72 divide-y overflow-y-auto">
            {items.map((item) => {
              const Icon = item.kind === "water" ? Droplets : AlarmClock;
              return (
                <li key={item.id} className="flex items-start gap-2 py-2.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rose)]" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-sm text-primary">{labels[item.kind]}</p>
                    <p className="text-xs text-muted-foreground">{date.format(item.createdAt)}</p>
                  </div>
                  {!item.read && <span className="ms-auto mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--rose)]" aria-hidden />}
                </li>
              );
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
