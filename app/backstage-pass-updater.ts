import { Item } from './item';
import { ItemQuality } from './item-quality';
import { ItemUpdater } from './item-updater';

export class BackstagePassUpdater implements ItemUpdater {
  update(item: Item): void {
    ItemQuality.increase(item);
    if (item.sellIn < 11) {
      ItemQuality.increase(item);
    }
    if (item.sellIn < 6) {
      ItemQuality.increase(item);
    }

    item.sellIn = item.sellIn - 1;

    if (item.sellIn < 0) {
      item.quality = 0;
    }
  }
}
