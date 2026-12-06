import { Item } from './item';

export class ItemQuality {
  static readonly MINIMUM = 0;
  static readonly MAXIMUM = 50;

  private constructor() {}

  static increase(item: Item): void {
    if (item.quality < ItemQuality.MAXIMUM) {
      item.quality = item.quality + 1;
    }
  }

  static decrease(item: Item): void {
    if (item.quality > ItemQuality.MINIMUM) {
      item.quality = item.quality - 1;
    }
  }
}
