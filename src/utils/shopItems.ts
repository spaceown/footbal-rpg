export interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'boost' | 'consumable' | 'cosmetic';
  statBoosts?: { group: string; stat: string; amount: number }[];
  effect?: string;
  maxOwn?: number;
}

export const shopItems: ShopItem[] = [
  {
    id: 'golden_boots',
    name: 'Golden Boots',
    description: 'The boots worn by champions. Permanently increases Finishing (Finishing) +3 and Shot Power +2.',
    price: 75000,
    category: 'boost',
    statBoosts: [
      { group: 'attack', stat: 'finishing', amount: 3 },
      { group: 'power', stat: 'shotPower', amount: 2 },
    ],
  },
  {
    id: 'tactical_playbook',
    name: 'Tactical Playbook',
    description: 'A masterpiece that develops football intelligence. Permanently increases Vision +2 and Passing +2.',
    price: 50000,
    category: 'boost',
    statBoosts: [
      { group: 'mentality', stat: 'vision', amount: 2 },
      { group: 'skill', stat: 'passing', amount: 2 },
    ],
  },
  {
    id: 'titanium_shinguards',
    name: 'Titanium Shin Guards',
    description: 'Indestructible protection. Permanently increases Tackling +2 and Strength +2.',
    price: 50000,
    category: 'boost',
    statBoosts: [
      { group: 'defense', stat: 'tackling', amount: 2 },
      { group: 'power', stat: 'strength', amount: 2 },
    ],
  },
  {
    id: 'speed_cleats',
    name: 'Hyper Speed Cleats',
    description: 'Designed for pure speed. Permanently increases Sprint Speed +3 and Acceleration +2.',
    price: 65000,
    category: 'boost',
    statBoosts: [
      { group: 'movement', stat: 'sprintSpeed', amount: 3 },
      { group: 'movement', stat: 'acceleration', amount: 2 },
    ],
  },
  {
    id: 'gk_gloves',
    name: 'Professional Goalkeeper Gloves',
    description: 'Top-tier goalkeeper gloves. Permanently increases Diving +2, Handling +2, and Reflexes +1.',
    price: 60000,
    category: 'boost',
    statBoosts: [
      { group: 'goalkeeper', stat: 'diving', amount: 2 },
      { group: 'goalkeeper', stat: 'handling', amount: 2 },
      { group: 'goalkeeper', stat: 'reflexes', amount: 1 },
    ],
  },
  {
    id: 'dribble_king_ball',
    name: 'Dribble King Ball',
    description: 'Special weighted training ball. Permanently increases Dribbling +3 and Ball Control +2.',
    price: 55000,
    category: 'boost',
    statBoosts: [
      { group: 'skill', stat: 'dribbling', amount: 3 },
      { group: 'skill', stat: 'ballControl', amount: 2 },
    ],
  },

  {
    id: 'energy_drink',
    name: 'Energy Drink',
    description: 'Instantly resets the Train cooldown, allowing you to train again immediately.',
    price: 15000,
    category: 'consumable',
    effect: 'reset_train_cooldown',
  },
  {
    id: 'protein_shake',
    name: 'Protein Shake',
    description: 'Doubles the coin amount you earn from your next training.',
    price: 10000,
    category: 'consumable',
    effect: 'double_train_coins',
  },
  {
    id: 'lucky_charm',
    name: 'Lucky Charm',
    description: 'Boosts penalty goal chance to 70% for one time.',
    price: 8000,
    category: 'consumable',
    effect: 'boost_penalty_chance',
  },
  {
    id: 'medical_kit',
    name: 'Medical Kit',
    description: 'Instantly resets the Duel cooldown.',
    price: 12000,
    category: 'consumable',
    effect: 'reset_duel_cooldown',
  },

  {
    id: 'insurance_policy',
    name: 'Insurance Policy',
    description: 'Protects you from injury events. Automatically used when an injury would occur.',
    price: 20000,
    category: 'consumable',
    effect: 'protect_injury',
  },
  {
    id: 'lawyer',
    name: 'Lawyer',
    description: 'Protects you from fine events. Automatically used when a fine is about to occur.',
    price: 15000,
    category: 'consumable',
    effect: 'protect_fine',
  },
  {
    id: 'vitamin_pack',
    name: 'Vitamin Pack',
    description: 'Protects you from form drop events. Automatically used when your form is about to drop.',
    price: 12000,
    category: 'consumable',
    effect: 'protect_form_drop',
  },
];

export function getItem(itemId: string): ShopItem | undefined {
  return shopItems.find(i => i.id === itemId);
}
