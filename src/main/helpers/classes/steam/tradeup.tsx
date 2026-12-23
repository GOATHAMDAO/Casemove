/** Adds the in-game collection name to skins, for the Collections column. */
export class tradeUps {
  directory: Record<string, string> = {};

  constructor() {
    const collections = require('./backup/collections.json');
    for (const [collection, skins] of Object.entries(collections)) {
      Object.keys(skins as object).forEach((skin) => {
        this.directory[skin] = collection;
      });
    }
  }

  async getTradeUp(items: Array<any>) {
    items.forEach((item) => {
      const collection = this.directory[
        String(item.item_name || '').replace('StatTrak™ ', '')
      ];
      if (collection !== undefined) item['collection'] = collection;
    });
    return items;
  }
}
