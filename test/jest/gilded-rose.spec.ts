import * as fs from 'fs';
import * as path from 'path';
import { Item, GildedRose } from '@/gilded-rose';

/**
 * Characterisation tests: they freeze the behaviour of the legacy code,
 * whether that behaviour is correct or not. They exist to protect the
 * refactoring, not to express the desired business rules.
 */
describe('GildedRose', () => {
  const NORMAL = '+5 Dexterity Vest';
  const AGED_BRIE = 'Aged Brie';
  const SULFURAS = 'Sulfuras, Hand of Ragnaros';
  const BACKSTAGE_PASS = 'Backstage passes to a TAFKAL80ETC concert';

  // --- Normal items -----------------------------------------------------

  it('loses one quality per day for a normal item', () => {
    expectItem(updateOne(NORMAL, 10, 20), 9, 19);
  });

  it('loses two quality per day once the sell by date has passed', () => {
    expectItem(updateOne(NORMAL, 0, 20), -1, 18);
  });

  it('never drops the quality of a normal item below zero', () => {
    expectItem(updateOne(NORMAL, 10, 0), 9, 0);
  });

  it('never drops the quality of a normal item below zero after the sell by date', () => {
    expectItem(updateOne(NORMAL, 0, 1), -1, 0);
  });

  // --- Aged Brie --------------------------------------------------------

  it('gains one quality per day for Aged Brie', () => {
    expectItem(updateOne(AGED_BRIE, 2, 0), 1, 1);
  });

  it('gains two quality per day for Aged Brie once the sell by date has passed', () => {
    expectItem(updateOne(AGED_BRIE, 0, 10), -1, 12);
  });

  it('never raises the quality of Aged Brie above fifty', () => {
    expectItem(updateOne(AGED_BRIE, 10, 50), 9, 50);
  });

  it('never raises the quality of Aged Brie above fifty after the sell by date', () => {
    expectItem(updateOne(AGED_BRIE, 0, 49), -1, 50);
  });

  // --- Sulfuras ---------------------------------------------------------

  it('never changes Sulfuras', () => {
    expectItem(updateOne(SULFURAS, 0, 80), 0, 80);
  });

  it('never decreases the sell in date of Sulfuras', () => {
    expectItem(updateOne(SULFURAS, 5, 80), 5, 80);
  });

  it('does not clamp the quality of Sulfuras to fifty', () => {
    expectItem(updateOne(SULFURAS, -1, 120), -1, 120);
  });

  // --- Backstage passes -------------------------------------------------

  it('gains one quality for a backstage pass when more than ten days remain', () => {
    expectItem(updateOne(BACKSTAGE_PASS, 15, 20), 14, 21);
  });

  it('gains two quality for a backstage pass at eleven days remaining', () => {
    // The sell in date is compared before being decremented.
    expectItem(updateOne(BACKSTAGE_PASS, 11, 20), 10, 21);
  });

  it('gains two quality for a backstage pass when ten days remain', () => {
    expectItem(updateOne(BACKSTAGE_PASS, 10, 20), 9, 22);
  });

  it('gains two quality for a backstage pass when six days remain', () => {
    expectItem(updateOne(BACKSTAGE_PASS, 6, 20), 5, 22);
  });

  it('gains three quality for a backstage pass when five days remain', () => {
    expectItem(updateOne(BACKSTAGE_PASS, 5, 20), 4, 23);
  });

  it('gains three quality for a backstage pass on the last day', () => {
    expectItem(updateOne(BACKSTAGE_PASS, 1, 20), 0, 23);
  });

  it('drops a backstage pass to zero quality after the concert', () => {
    expectItem(updateOne(BACKSTAGE_PASS, 0, 20), -1, 0);
  });

  it('never raises the quality of a backstage pass above fifty', () => {
    expectItem(updateOne(BACKSTAGE_PASS, 5, 49), 4, 50);
  });

  // --- Unknown and Conjured items ---------------------------------------

  it('treats an unknown item like a normal item', () => {
    expectItem(updateOne('foo', 10, 20), 9, 19);
  });

  it('currently treats a Conjured item like a normal item', () => {
    // "Conjured" is not implemented in the legacy code: it degrades once per day.
    expectItem(updateOne('Conjured Mana Cake', 3, 6), 2, 5);
  });

  // --- Collection level -------------------------------------------------

  it('supports an empty item list', () => {
    const items: Item[] = [];

    new GildedRose(items).updateQuality();

    expect(items).toHaveLength(0);
  });

  it('updates every item of the list', () => {
    const items = [new Item(NORMAL, 10, 20), new Item(AGED_BRIE, 10, 20), new Item(SULFURAS, 10, 20)];

    new GildedRose(items).updateQuality();

    expectItem(items[0], 9, 19);
    expectItem(items[1], 9, 21);
    expectItem(items[2], 10, 20);
  });

  // --- Golden master ----------------------------------------------------

  it('matches the legacy output over thirty days', () => {
    const items = [
      new Item('+5 Dexterity Vest', 10, 20),
      new Item('Aged Brie', 2, 0),
      new Item('Elixir of the Mongoose', 5, 7),
      new Item('Sulfuras, Hand of Ragnaros', 0, 80),
      new Item('Sulfuras, Hand of Ragnaros', -1, 80),
      new Item('Backstage passes to a TAFKAL80ETC concert', 15, 20),
      new Item('Backstage passes to a TAFKAL80ETC concert', 10, 49),
      new Item('Backstage passes to a TAFKAL80ETC concert', 5, 49),
      new Item('Conjured Mana Cake', 3, 6),
    ];

    const expected = readGoldenMaster();
    const actual = renderThirtyDays(items);

    expect(normalise(actual)).toBe(normalise(expected));
  });

  // --- Helpers ----------------------------------------------------------

  function updateOne(name: string, sellIn: number, quality: number): Item {
    const items = [new Item(name, sellIn, quality)];

    new GildedRose(items).updateQuality();

    return items[0];
  }

  function expectItem(item: Item, expectedSellIn: number, expectedQuality: number): void {
    expect({ sellIn: item.sellIn, quality: item.quality }).toEqual({
      sellIn: expectedSellIn,
      quality: expectedQuality,
    });
  }

  function renderThirtyDays(items: Item[]): string {
    const app = new GildedRose(items);
    let output = '';

    for (let day = 0; day < 30; day++) {
      output += `-------- day ${day} --------\n`;
      output += 'name, sellIn, quality\n';
      items.forEach((item) => {
        output += `${item.name}, ${item.sellIn}, ${item.quality}\n`;
      });
      output += '\n';
      app.updateQuality();
    }

    return output;
  }

  function readGoldenMaster(): string {
    return fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'golden-master-30-days.txt'), 'utf8');
  }

  function normalise(output: string): string {
    return output.replace(/\r\n/g, '\n').replace(/\n+$/, '\n');
  }
});
