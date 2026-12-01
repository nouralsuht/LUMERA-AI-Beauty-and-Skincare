import { useEffect, useRef } from "react";
import { useUser } from "@clerk/react";
import { useGetBeautyReminders, getGetBeautyRemindersQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { readNotifications, writeNotifications, type ReminderNotification } from "@/lib/reminder-notifications";
import { reminderClock, reminderDays, waterTimes } from "@/lib/reminders";

/** In-app reminders: only fire while LUMÉRA is open in a tab. */
export function ReminderRunner() {
  const { isSignedIn, user } = useUser();
  const userId = user?.id;
  const { tr } = useI18n();
  const { toast } = useToast();
  const { data } = useGetBeautyReminders({ query: { enabled: !!isSignedIn, queryKey: getGetBeautyRemindersQueryKey() } });
  const fired = useRef(new Set<string>());
  const trRef = useRef(tr);
  trRef.current = tr;
  const toastRef = useRef(toast);
  toastRef.current = toast;

  useEffect(() => {
    if (!isSignedIn || !userId || !data?.enabled) return;
    const check = () => {
      const { date, hhmm, weekday } = reminderClock(new Date(), data.timezone);
      if (!reminderDays(data).includes(weekday)) return;
      const key = `${userId}-${date}-${hhmm}`;
      if (fired.current.has(key)) return;
      let kind: ReminderNotification["kind"];
      let msg: string;
      if (hhmm === data.morningTime) { kind = "morning"; msg = trRef.current("Time for your morning routine.", "حان وقت روتينك الصباحي."); }
      else if (hhmm === data.eveningTime) { kind = "evening"; msg = trRef.current("Time for your evening routine.", "حان وقت روتينك المسائي."); }
      else if (waterTimes(data).includes(hhmm)) { kind = "water"; msg = trRef.current("A gentle reminder to drink some water.", "تذكير لطيف بشرب الماء."); }
      else return;
      fired.current.add(key);
      const items = readNotifications(userId);
      if (items.some((item) => item.id === key)) return;
      writeNotifications(userId, [{ id: key, kind, createdAt: Date.now(), read: false }, ...items]);
      if ("Notification" in window && Notification.permission === "granted") {
        try {
          new Notification("LUMÉRA", { body: msg, icon: `${import.meta.env.BASE_URL}logo.svg` });
        } catch {
          toastRef.current({ title: "LUMÉRA", description: msg });
        }
      } else toastRef.current({ title: "LUMÉRA", description: msg });
    };
    check();
    const id = window.setInterval(check, 20000);
    return () => window.clearInterval(id);
  }, [data, isSignedIn, userId]);

  return null;
}
