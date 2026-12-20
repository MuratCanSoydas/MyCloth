import { Cloth } from "../../types/cloth";
import { LaundryBasketGroup } from "../../types/basket";
import { WASH_OPTIONS } from "../../constants/options";
import { WashGroupingMode } from "../../store/settingsStore";

// Çamaşır sepeti KALICI bir veri değildir; her çağrıldığında mevcut kıyafet
// listesinden anlık olarak hesaplanır (computed data). Bir kıyafet, kaç kez
// giyildiği (currentWearCount) belirlenen limite (wearsBeforeWash) ulaştığında
// otomatik olarak sepete "düşmüş" sayılır — ayrı bir taşıma işlemine gerek yoktur.
// Gruplama şekli kullanıcı ayarına bağlıdır (settingsStore.washGroupingModes):
// kullanıcı renk / kumaş / sıcaklık boyutlarından birini veya birkaçını seçer;
// birden fazla seçiliyse gruplar o boyutların birleşimine göre oluşur.

function washLabel(condition: string): string {
  return WASH_OPTIONS.find((w) => w.value === condition)?.label ?? condition;
}

function dimensionValue(cloth: Cloth, mode: WashGroupingMode): string {
  switch (mode) {
    case "fabric":
      return cloth.fabricType;
    case "temperature":
      return washLabel(cloth.washCondition);
    case "color":
    default:
      return cloth.colorGroup;
  }
}

function groupKeyAndLabel(cloth: Cloth, modes: WashGroupingMode[]): { key: string; label: string } {
  const parts = modes.map((mode) => dimensionValue(cloth, mode));
  return { key: parts.join("|"), label: parts.join(" · ") };
}

export function getLaundryBasketGroups(
  clothes: Cloth[],
  washGroupingModes: WashGroupingMode[],
  machineCapacity: number
): LaundryBasketGroup[] {
  const modes = washGroupingModes.length > 0 ? washGroupingModes : (["color"] as WashGroupingMode[]);
  // Sepetten çıkarılmış (ertelenmiş) kıyafetler aktif sepet gruplarında görünmez;
  // ayrı "Ertelenenler" sekmesinde dururlar (bkz. sepet.tsx).
  const dueForWash = clothes.filter(
    (c) => !c.deferred && c.currentWearCount >= c.wearsBeforeWash
  );

  const groupsByKey = new Map<string, LaundryBasketGroup>();

  for (const cloth of dueForWash) {
    const { key, label } = groupKeyAndLabel(cloth, modes);
    const existing = groupsByKey.get(key);

    if (existing) {
      existing.clothes.push(cloth);
    } else {
      groupsByKey.set(key, {
        key,
        label,
        clothes: [cloth],
        idealCapacity: machineCapacity,
      });
    }
  }

  return Array.from(groupsByKey.values());
}

export function getTotalClothesWaitingForWash(clothes: Cloth[]): number {
  return clothes.filter((c) => !c.deferred && c.currentWearCount >= c.wearsBeforeWash).length;
}

// Sepetten çıkarılmış (ertelenmiş) kıyafetler — "Ertelenenler" sekmesi için.
export function getDeferredClothes(clothes: Cloth[]): Cloth[] {
  return clothes.filter((c) => c.deferred);
}
