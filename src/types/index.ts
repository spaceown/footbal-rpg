import { Client, Message, Interaction } from 'discord.js';

export interface Command {
  name: string;
  description: string;
  aliases?: string[];
  adminOnly?: boolean;
  staffOnly?: boolean;
  execute: (client: Client, message: Message, args: string[]) => Promise<void> | void;
}

export interface Component {
  customId: string;
  type: 'BUTTON' | 'SELECT_MENU' | 'MODAL';
  execute: (client: Client, interaction: Interaction) => Promise<void> | void;
}
