import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { addDays, addWeeks, differenceInCalendarWeeks, format, isAfter, isSameDay, startOfDay, startOfWeek } from "date-fns";
import { tr } from "date-fns/locale";
import { toDateKey } from "../../lib/date";

interface WeeklyCalendarStripProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  // Kayıt bulunan günler ("yyyy-MM-dd") — altlarında küçük bir nokta gösterilir.
  markedDateKeys?: Set<string>;
}

// Bugün Ne Giydim ekranının üstündeki takvim şeridi. Bir haftanın 7 gününü
// (Pazartesi'den başlayarak) gösterir; oklarla geçmiş haftalara sınırsız
// gidilebilir. Gelecek günler seçilemez. "Bugün" ile güncel haftaya dönülür.
export function WeeklyCalendarStrip({ selectedDate, onSelectDate, markedDateKeys }: WeeklyCalendarStripProps) {
  const today = startOfDay(new Date());
  const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekOffsetOf = (date: Date) =>
    differenceInCalendarWeeks(date, today, { weekStartsOn: 1 });

  // 0 = bu hafta, -1 = geçen hafta, ...
  const [weekOffset, setWeekOffset] = useState(() => Math.min(0, weekOffsetOf(selectedDate)));

  const weekStart = addWeeks(currentWeekStart, weekOffset);
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekEnd = days[6];
  const rangeLabel =
    weekStart.getMonth() === weekEnd.getMonth()
      ? `${format(weekStart, "d")} – ${format(weekEnd, "d MMMM yyyy", { locale: tr })}`
      : `${format(weekStart, "d MMM", { locale: tr })} – ${format(weekEnd, "d MMM yyyy", { locale: tr })}`;
  const isCurrentWeek = weekOffset >= 0;
  const selectedIsToday = isSameDay(selectedDate, today);

  return (
    <View className="mb-4">
      <View className="flex-row items-center justify-between mb-2">
        <Pressable onPress={() => setWeekOffset((w) => w - 1)} hitSlop={10} className="p-1.5 rounded-lg bg-gray-100">
          <Ionicons name="chevron-back" size={18} color="#374151" />
        </Pressable>
        <View className="flex-row items-center">
          <Text className="text-sm font-semibold text-gray-800">{rangeLabel}</Text>
          {!isCurrentWeek || !selectedIsToday ? (
            <Pressable
              onPress={() => {
                setWeekOffset(0);
                onSelectDate(new Date());
              }}
              hitSlop={8}
              className="ml-2 px-2 py-0.5 rounded-full bg-primary/10"
            >
              <Text className="text-[11px] font-semibold text-primary">Bugün</Text>
            </Pressable>
          ) : null}
        </View>
        <Pressable
          onPress={() => setWeekOffset((w) => Math.min(0, w + 1))}
          disabled={isCurrentWeek}
          hitSlop={10}
          style={{ opacity: isCurrentWeek ? 0.3 : 1 }}
          className="p-1.5 rounded-lg bg-gray-100"
        >
          <Ionicons name="chevron-forward" size={18} color="#374151" />
        </Pressable>
      </View>

      <View className="flex-row justify-between">
        {days.map((day) => {
          const isSelected = isSameDay(day, selectedDate);
          const isFuture = isAfter(day, today);
          const hasRecord = markedDateKeys?.has(toDateKey(day)) ?? false;
          return (
            <Pressable
              key={toDateKey(day)}
              onPress={() => onSelectDate(day)}
              disabled={isFuture}
              style={{ opacity: isFuture ? 0.35 : 1 }}
              className={`items-center px-2 py-2 rounded-xl ${isSelected ? "bg-primary" : "bg-gray-100"}`}
            >
              <Text className={`text-xs ${isSelected ? "text-white" : "text-gray-500"}`}>
                {format(day, "EEEEEE", { locale: tr })}
              </Text>
              <Text className={`text-sm font-semibold ${isSelected ? "text-white" : "text-gray-900"}`}>
                {format(day, "d")}
              </Text>
              <View
                className={`w-1 h-1 rounded-full mt-0.5 ${
                  hasRecord ? (isSelected ? "bg-white" : "bg-primary") : "bg-transparent"
                }`}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
