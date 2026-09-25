import { Pressable, Text, View } from "react-native";
import { addDays, format, isSameDay, startOfWeek } from "date-fns";
import { tr } from "date-fns/locale";

interface WeeklyCalendarStripProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

// Bugün Ne Giydim ekranının üstündeki haftalık takvim şeridi. İçinde bulunulan
// haftanın 7 gününü (Pazartesi'den başlayarak) gösterir; seçili gün vurgulanır.
export function WeeklyCalendarStrip({ selectedDate, onSelectDate }: WeeklyCalendarStripProps) {
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <View className="flex-row justify-between mb-4">
      {days.map((day) => {
        const isSelected = isSameDay(day, selectedDate);
        return (
          <Pressable
            key={day.toISOString()}
            onPress={() => onSelectDate(day)}
            className={`items-center px-2 py-2 rounded-xl ${isSelected ? "bg-primary" : "bg-gray-100"}`}
          >
            <Text className={`text-xs ${isSelected ? "text-white" : "text-gray-500"}`}>
              {format(day, "EEEEEE", { locale: tr })}
            </Text>
            <Text className={`text-sm font-semibold ${isSelected ? "text-white" : "text-gray-900"}`}>
              {format(day, "d")}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
