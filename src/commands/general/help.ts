import { Client, Message } from 'discord.js';
import { Command } from '../../types';
import { createPage, v2Message, Colors } from '../../utils/ui';

const helpCommand: Command = {
  name: 'help',
  description: 'Lists all available commands',
  aliases: ['h'],
  async execute(client: Client, message: Message, args: string[]) {
    const page = createPage({
      accentColor: Colors.neutral,
      title: 'Actel Football RPG — Commands',
      subtitle: 'List of all operations you can perform:',
      sections: [
        {
          label: 'MINI GAMES & ECONOMY',
          content: [
            `**.penalty** — Take a penalty shot and earn coins (1 hour cooldown)`,
            `**.train** — Develop your stats and earn coins (12 hour cooldown)`,
            `**.duel @user** — Challenge another player to a 1v1 match (30 min cooldown)`,
          ].join('\n')
        },
        {
          label: 'MARKET & INVENTORY',
          content: [
            `**.shop** — Browse the market for upgrades and items`,
            `**.buy <item_id>** — Purchase an item from the market`,
            `**.inventory** — View your items and balance`,
          ].join('\n')
        },
        {
          label: 'STATISTICS & LEADERBOARD',
          content: [
            `**.stats [@user]** — View your own or another player's detailed stats`,
            `**.top** — View the top 10 players on this server`,
            `**.leaderboard** — View the top 10 players globally`,
          ].join('\n')
        },
        {
          label: 'MANAGEMENT & SETTINGS',
          content: [
            `**.settings** — Configure bot roles and log channels (Admin)`,
            `**.add @user <amount> <skill>** — Add stats to a player (Staff)`,
            `**.remove @user <amount> <skill>** — Remove stats from a player (Staff)`,
          ].join('\n')
        }
      ],
      footer: 'Tip: Playing games has a 12% chance of triggering random events!',
    });

    await message.reply(v2Message([page]));
  }
};

export default helpCommand;
