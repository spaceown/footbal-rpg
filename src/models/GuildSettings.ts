import { Schema, model, Document } from 'mongoose';

export interface IGuildSettings extends Document {
  guildId: string;
  trainingChannels: string[];
  statLogChannel?: string;
  roles: {
    footballer?: string;
    manager?: string;
    member?: string;
  };
}

const GuildSettingsSchema = new Schema<IGuildSettings>({
  guildId: { type: String, required: true, unique: true },
  trainingChannels: { type: [String], default: [] },
  statLogChannel: { type: String },
  roles: {
    footballer: { type: String },
    manager: { type: String },
    member: { type: String },
  }
});

export const GuildSettingsModel = model<IGuildSettings>('GuildSettings', GuildSettingsSchema);
