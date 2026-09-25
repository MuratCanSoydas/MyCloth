import { ScrollView } from "react-native";
import { Chip } from "../ui/Chip";
import { CATEGORY_OPTIONS } from "../../constants/options";
import { Category } from "../../types/cloth";

interface CategoryFilterChipsProps {
  selected: Category | "Tümü";
  onSelect: (category: Category | "Tümü") => void;
}

// Dolabım ekranının üstündeki yatay kaydırmalı kategori filtre şeridi.
export function CategoryFilterChips({ selected, onSelect }: CategoryFilterChipsProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
      <Chip label="Tümü" selected={selected === "Tümü"} onPress={() => onSelect("Tümü")} />
      {CATEGORY_OPTIONS.map((opt) => (
        <Chip
          key={opt.value}
          label={opt.label}
          selected={selected === opt.value}
          onPress={() => onSelect(opt.value)}
        />
      ))}
    </ScrollView>
  );
}
