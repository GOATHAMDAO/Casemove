import { createCSGOImage } from '../../../functionsClasses/createCSGOImage';

// Steam's own rarity colours. The key is the rarity number that the CS2 Game
// Coordinator sends with every item, so nothing has to be looked up online.
const rarityColors: Record<number, string> = {
  1: '#b0c3d9',
  2: '#5e98d9',
  3: '#4b69ff',
  4: '#8847ff',
  5: '#d32ce6',
  6: '#eb4b4b',
  7: '#e4ae39',
};
const defaultRarityColor = '#b0c3d9';

const weaponRarityNames: Record<number, string> = {
  1: 'Consumer Grade',
  2: 'Industrial Grade',
  3: 'Mil-Spec',
  4: 'Restricted',
  5: 'Classified',
  6: 'Covert',
  7: 'Contraband',
};
const agentRarityNames: Record<number, string> = {
  3: 'Distinguished',
  4: 'Exceptional',
  5: 'Superior',
  6: 'Master',
};
const otherRarityNames: Record<number, string> = {
  1: 'Base Grade',
  3: 'High Grade',
  4: 'Remarkable',
  5: 'Exotic',
  6: 'Extraordinary',
  7: 'Contraband',
};

export function getRarityColor(itemRow: any): string {
  return rarityColors[Number(itemRow?.item_rarity)] || defaultRarityColor;
}

export function getRarityName(itemRow: any): string {
  const rarity = Number(itemRow?.item_rarity);
  if (itemRow?.item_paint_wear !== undefined) return weaponRarityNames[rarity] || '';
  if (itemRow?.item_url?.includes('econ/characters')) return agentRarityNames[rarity] || '';
  return otherRarityNames[rarity] || '';
}

/** Item picture on a card tinted and underlined with the item's rarity colour. */
export function ItemRarityImage({ itemRow }: { itemRow: any }) {
  return (
    <span
      className="item-rarity-card"
      style={{ '--item-rarity': getRarityColor(itemRow) } as React.CSSProperties}
      title={getRarityName(itemRow) || undefined}
    >
      <img src={createCSGOImage(itemRow.item_image_url || itemRow.item_url)} alt="" />
    </span>
  );
}
