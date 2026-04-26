import { Schema, model, Document } from 'mongoose';

export interface IInventoryItem {
  itemId: string;
  amount: number;
}

export interface IUserStats extends Document {
  guildId: string;
  userId: string;
  coins: number;
  inventory: IInventoryItem[];
  cooldowns: {
    train: Date | null;
    penalty: Date | null;
    duel: Date | null;
  };
  stats: {
    attack: { finishing: number; heading: number; longShots: number };
    defense: { tackling: number; marking: number; interceptions: number };
    skill: { dribbling: number; ballControl: number; passing: number };
    power: { shotPower: number; jumping: number; stamina: number; strength: number };
    movement: { acceleration: number; sprintSpeed: number; agility: number };
    mentality: { vision: number; positioning: number; composure: number };
    goalkeeper: { diving: number; handling: number; reflexes: number };
  };
}

const UserStatsSchema = new Schema<IUserStats>({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  coins: { type: Number, default: 0 },
  inventory: [{
    itemId: { type: String, required: true },
    amount: { type: Number, default: 1 }
  }],
  cooldowns: {
    train: { type: Date, default: null },
    penalty: { type: Date, default: null },
    duel: { type: Date, default: null },
  },
  stats: {
    attack: {
      finishing: { type: Number, default: 0 },
      heading: { type: Number, default: 0 },
      longShots: { type: Number, default: 0 },
    },
    defense: {
      tackling: { type: Number, default: 0 },
      marking: { type: Number, default: 0 },
      interceptions: { type: Number, default: 0 },
    },
    skill: {
      dribbling: { type: Number, default: 0 },
      ballControl: { type: Number, default: 0 },
      passing: { type: Number, default: 0 },
    },
    power: {
      shotPower: { type: Number, default: 0 },
      jumping: { type: Number, default: 0 },
      stamina: { type: Number, default: 0 },
      strength: { type: Number, default: 0 },
    },
    movement: {
      acceleration: { type: Number, default: 0 },
      sprintSpeed: { type: Number, default: 0 },
      agility: { type: Number, default: 0 },
    },
    mentality: {
      vision: { type: Number, default: 0 },
      positioning: { type: Number, default: 0 },
      composure: { type: Number, default: 0 },
    },
    goalkeeper: {
      diving: { type: Number, default: 0 },
      handling: { type: Number, default: 0 },
      reflexes: { type: Number, default: 0 },
    }
  }
});

UserStatsSchema.index({ guildId: 1, userId: 1 }, { unique: true });

export const UserStatsModel = model<IUserStats>('UserStats', UserStatsSchema);

export function calculateOverall(stats: IUserStats['stats']): number {
  const allValues = [
    stats.attack.finishing, stats.attack.heading, stats.attack.longShots,
    stats.defense.tackling, stats.defense.marking, stats.defense.interceptions,
    stats.skill.dribbling, stats.skill.ballControl, stats.skill.passing,
    stats.power.shotPower, stats.power.jumping, stats.power.stamina, stats.power.strength,
    stats.movement.acceleration, stats.movement.sprintSpeed, stats.movement.agility,
    stats.mentality.vision, stats.mentality.positioning, stats.mentality.composure,
    stats.goalkeeper.diving, stats.goalkeeper.handling, stats.goalkeeper.reflexes,
  ];
  const sum = allValues.reduce((a, b) => a + b, 0);
  return Math.round((sum / allValues.length) * 10) / 10;
}

