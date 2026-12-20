import { Cloth } from "./cloth";

export interface LaundryBasketGroup {
  key: string;
  label: string;
  clothes: Cloth[];
  idealCapacity: number;
}
