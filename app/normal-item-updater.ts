import { Item } from './item';
import { ItemQuality } from './item-quality';
import { ItemUpdater } from './item-updater';

export class NormalItemUpdater implements ItemUpdater {
  update(item: Item): void {
    ItemQuality.decrease(item);
    item.sellIn = item.sellIn - 1;
    if (item.sellIn < 0) {
      ItemQuality.decrease(item);
    }
  }
}
