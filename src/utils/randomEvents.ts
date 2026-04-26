import { IUserStats } from '../models/UserStats';
import { allStats, statGroups } from './statWhitelist';

const EVENT_CHANCE = 0.12;

export type RandomEventType = 'injury' | 'red_card' | 'fine' | 'form_drop' | 'bonus' | 'none';

export interface RandomEventResult {
  type: RandomEventType;
  title: string;
  description: string;
  blocked: boolean;
  blockedBy?: string;
  coinChange: number;
  statChange?: { group: string; stat: string; amount: number };
  cooldownHours?: number;
}

interface InjuryEvent {
  type: 'injury';
  title: string;
  description: string;
  cooldownHours: number;
  protectedBy: string;
}

interface RedCardEvent {
  type: 'red_card';
  title: string;
  description: string;
  cooldownHours: number;
  protectedBy: string;
}

interface FineEvent {
  type: 'fine';
  title: string;
  description: string;
  coinLoss: number;
  protectedBy: string;
}

interface FormDropEvent {
  type: 'form_drop';
  title: string;
  description: string;
  protectedBy: string;
}

interface BonusEvent {
  type: 'bonus';
  title: string;
  description: string;
  coinGain: number;
}

const negativeEvents: (InjuryEvent | RedCardEvent | FineEvent | FormDropEvent)[] = [
  {
    type: 'injury',
    title: 'Injury!',
    description: 'You sprained your ankle during training. All activities are locked for {hours} hours.',
    cooldownHours: 6,
    protectedBy: 'insurance_policy',
  },
  {
    type: 'injury',
    title: 'Muscle Tear!',
    description: 'You tore your hamstring while sprinting. You need to rest — activities locked for {hours} hours.',
    cooldownHours: 4,
    protectedBy: 'insurance_policy',
  },
  {
    type: 'injury',
    title: 'Knee Collision!',
    description: 'You took a hit to the knee in a tackle. You need {hours} hours to recover.',
    cooldownHours: 8,
    protectedBy: 'insurance_policy',
  },

  {
    type: 'red_card',
    title: 'Red Card!',
    description: 'You tackled too hard and got sent off! You are banned from duels for {hours} hours.',
    cooldownHours: 3,
    protectedBy: 'insurance_policy',
  },
  {
    type: 'red_card',
    title: 'Violent Protest!',
    description: 'You argued with the referee and got sent off! You cannot duel for {hours} hours.',
    cooldownHours: 5,
    protectedBy: 'insurance_policy',
  },

  {
    type: 'fine',
    title: 'FIFA Fine!',
    description: 'FIFA imposed a {coins} coin fine on you for irregular manager payments.',
    coinLoss: 3000,
    protectedBy: 'lawyer',
  },
  {
    type: 'fine',
    title: 'Tax Audit!',
    description: 'The tax office imposed a {coins} coin fine for undeclared income.',
    coinLoss: 4000,
    protectedBy: 'lawyer',
  },
  {
    type: 'fine',
    title: 'Club Penalty!',
    description: 'You were late for training. Management deducted {coins} coins from your salary.',
    coinLoss: 2000,
    protectedBy: 'lawyer',
  },

  {
    type: 'form_drop',
    title: 'Bad Form!',
    description: 'You had a terrible day on the field. Your **{stat}** ability dropped by 1 point.',
    protectedBy: 'vitamin_pack',
  },
  {
    type: 'form_drop',
    title: 'Unlucky Day!',
    description: 'Nothing went right today. Your **{stat}** ability decreased by 1 point.',
    protectedBy: 'vitamin_pack',
  },
];

const bonusEvents: BonusEvent[] = [
  {
    type: 'bonus',
    title: 'Talent Scout!',
    description: 'A high-level scout watched you and was impressed! You earned **+{coins} coins** as a bonus.',
    coinGain: 3000,
  },
  {
    type: 'bonus',
    title: 'Sponsorship Deal!',
    description: 'A famous brand made you their advertising face! You earned **+{coins} coins** from the deal.',
    coinGain: 5000,
  },
  {
    type: 'bonus',
    title: 'Fan Favorite!',
    description: 'Fans voted you Player of the Week! Reward: **+{coins} coins**.',
    coinGain: 2500,
  },
];

function removeInventoryItem(userStats: IUserStats, itemId: string): boolean {
  const idx = userStats.inventory.findIndex(i => i.itemId === itemId);
  if (idx === -1) return false;
  userStats.inventory[idx].amount -= 1;
  if (userStats.inventory[idx].amount <= 0) {
    userStats.inventory.splice(idx, 1);
  }
  return true;
}

function pickRandomStat(): { group: string; stat: string } {
  const groups = Object.keys(statGroups);
  const group = groups[Math.floor(Math.random() * groups.length)];
  const stats = statGroups[group];
  const stat = stats[Math.floor(Math.random() * stats.length)];
  return { group, stat };
}

export function rollRandomEvent(userStats: IUserStats): RandomEventResult {
  if (Math.random() > EVENT_CHANCE) {
    return { type: 'none', title: '', description: '', blocked: false, coinChange: 0 };
  }

  if (Math.random() < 0.30) {
    const bonus = bonusEvents[Math.floor(Math.random() * bonusEvents.length)];
    userStats.coins += bonus.coinGain;
    return {
      type: 'bonus',
      title: bonus.title,
      description: bonus.description.replace('{coins}', bonus.coinGain.toLocaleString()),
      blocked: false,
      coinChange: bonus.coinGain,
    };
  }

  const event = negativeEvents[Math.floor(Math.random() * negativeEvents.length)];

  const hasProtection = userStats.inventory.some(i => i.itemId === event.protectedBy);

  if (hasProtection) {
    removeInventoryItem(userStats, event.protectedBy);
    return {
      type: event.type,
      title: event.title,
      description: `~~${event.title}~~ — Your protective item activated!`,
      blocked: true,
      blockedBy: event.protectedBy,
      coinChange: 0,
    };
  }

  switch (event.type) {
    case 'injury': {
      const injuryEvent = event as InjuryEvent;
      const lockUntil = new Date(Date.now() + injuryEvent.cooldownHours * 3600000);
      if (!userStats.cooldowns) userStats.cooldowns = { train: null, penalty: null, duel: null };
      userStats.cooldowns.train = lockUntil;
      userStats.cooldowns.penalty = lockUntil;
      userStats.cooldowns.duel = lockUntil;
      return {
        type: 'injury',
        title: injuryEvent.title,
        description: injuryEvent.description.replace('{hours}', String(injuryEvent.cooldownHours)),
        blocked: false,
        coinChange: 0,
        cooldownHours: injuryEvent.cooldownHours,
      };
    }

    case 'red_card': {
      const rcEvent = event as RedCardEvent;
      const lockUntil = new Date(Date.now() + rcEvent.cooldownHours * 3600000);
      if (!userStats.cooldowns) userStats.cooldowns = { train: null, penalty: null, duel: null };
      userStats.cooldowns.duel = lockUntil;
      return {
        type: 'red_card',
        title: rcEvent.title,
        description: rcEvent.description.replace('{hours}', String(rcEvent.cooldownHours)),
        blocked: false,
        coinChange: 0,
        cooldownHours: rcEvent.cooldownHours,
      };
    }

    case 'fine': {
      const fineEvent = event as FineEvent;
      const actualLoss = Math.min(userStats.coins, fineEvent.coinLoss);
      userStats.coins -= actualLoss;
      return {
        type: 'fine',
        title: fineEvent.title,
        description: fineEvent.description.replace('{coins}', actualLoss.toLocaleString()),
        blocked: false,
        coinChange: -actualLoss,
      };
    }

    case 'form_drop': {
      const { group, stat } = pickRandomStat();
      const current = (userStats.stats as any)[group][stat] || 0;
      if (current > 0) {
        (userStats.stats as any)[group][stat] -= 1;
      }
      return {
        type: 'form_drop',
        title: event.title,
        description: (event as FormDropEvent).description.replace('{stat}', stat),
        blocked: false,
        coinChange: 0,
        statChange: { group, stat, amount: -1 },
      };
    }

    default:
      return { type: 'none', title: '', description: '', blocked: false, coinChange: 0 };
  }
}

export function formatEventField(result: RandomEventResult): { name: string; value: string } | null {
  if (result.type === 'none') return null;

  if (result.blocked) {
    const itemNames: Record<string, string> = {
      insurance_policy: 'Insurance Policy',
      lawyer: 'Lawyer',
      vitamin_pack: 'Vitamin Pack',
    };
    const blockerName = result.blockedBy ? itemNames[result.blockedBy] || result.blockedBy : 'Unknown Item';
    return {
      name: 'Event Blocked',
      value: `**${result.title}** was about to happen, but **${blockerName}** protected you. (Item consumed)`,
    };
  }

  return {
    name: result.title,
    value: result.description,
  };
}
