import { Item } from './item';
import { ItemUpdaterFactory } from './item-updater-factory';

export { Item } from './item';

export class GildedRose {
  items: Array<Item>;

  constructor(items: Array<Item> = []) {
    this.items = items;
  }

  updateQuality() {
    this.items.forEach((item) => ItemUpdaterFactory.forItem(item).update(item));

    return this.items;
  }
}
