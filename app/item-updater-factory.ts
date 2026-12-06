import { AgedBrieUpdater } from './aged-brie-updater';
import { BackstagePassUpdater } from './backstage-pass-updater';
import { Item } from './item';
import { ItemNames } from './item-names';
import { ItemUpdater } from './item-updater';
import { NormalItemUpdater } from './normal-item-updater';
import { SulfurasUpdater } from './sulfuras-updater';

export class ItemUpdaterFactory {
  private constructor() {}

  static forItem(item: Item): ItemUpdater {
    switch (item.name) {
      case ItemNames.AGED_BRIE:
        return new AgedBrieUpdater();
      case ItemNames.BACKSTAGE_PASS:
        return new BackstagePassUpdater();
      case ItemNames.SULFURAS:
        return new SulfurasUpdater();
      default:
        return new NormalItemUpdater();
    }
  }
}
