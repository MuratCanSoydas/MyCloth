import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";

// Tarihleri "yyyy-MM-dd" anahtarına YEREL saatle çevirir. Önceden
// toISOString() kullanılıyordu; bu UTC'ye çevirdiği için Türkiye'de (UTC+3)
// takvimden seçilen bir gün (yerel gece yarısı) bir önceki güne kaydediliyordu.
export function toDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function todayKey(): string {
  return toDateKey(new Date());
}

// "Bugün", "Dün", "5 gün önce" veya uzak tarihler için "12 Kas 2026".
export function formatRelativeDay(dateKey: string): string {
  const date = parseISO(dateKey);
  const diff = differenceInCalendarDays(new Date(), date);
  if (diff <= 0) return "Bugün";
  if (diff === 1) return "Dün";
  if (diff < 7) return `${diff} gün önce`;
  return format(date, "d MMM yyyy", { locale: tr });
}
