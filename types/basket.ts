import { Cloth, ColorGroup, WashCondition } from "./cloth";

export interface LaundryBasketGroup {
  key: string;
  washCondition: WashCondition;
  colorGroup: ColorGroup;
  clothes: Cloth[];
  idealCapacity: number;
}
