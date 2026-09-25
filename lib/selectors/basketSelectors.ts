import { Cloth } from "../../types/cloth";
import { LaundryBasketGroup } from "../../types/basket";
import { IDEAL_BASKET_CAPACITY } from "../../constants/options";

// Çamaşır sepeti KALICI bir veri değildir; her çağrıldığında mevcut kıyafet
// listesinden anlık olarak hesaplanır (computed data). Bir kıyafet, kaç kez
// giyildiği (currentWearCount) belirlenen limite (wearsBeforeWash) ulaştığında
// otomatik olarak sepete "düşmüş" sayılır — ayrı bir taşıma işlemine gerek yoktur.
export function getLaundryBasketGroups(clothes: Cloth[]): LaundryBasketGroup[] {
  const dueForWash = clothes.filter((c) => c.currentWearCount >= c.wearsBeforeWash);

  const groupsByKey = new Map<string, LaundryBasketGroup>();

  for (const cloth of dueForWash) {
    const key = `${cloth.washCondition}__${cloth.colorGroup}`;
    const existing = groupsByKey.get(key);

    if (existing) {
      existing.clothes.push(cloth);
    } else {
      groupsByKey.set(key, {
        key,
        washCondition: cloth.washCondition,
        colorGroup: cloth.colorGroup,
        clothes: [cloth],
        idealCapacity: IDEAL_BASKET_CAPACITY,
      });
    }
  }

  return Array.from(groupsByKey.values());
}

export function getTotalClothesWaitingForWash(clothes: Cloth[]): number {
  return clothes.filter((c) => c.currentWearCount >= c.wearsBeforeWash).length;
}
