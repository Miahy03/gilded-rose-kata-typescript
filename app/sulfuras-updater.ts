import { Item } from './item';
import { ItemUpdater } from './item-updater';

export class SulfurasUpdater implements ItemUpdater {
  update(item: Item): void {
    // Sulfuras is legendary: neither its quality nor its sell-in date ever changes.
  }
}
