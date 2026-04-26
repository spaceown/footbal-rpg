import { Client, Message } from 'discord.js';
import { Command } from '../../types';
import { UserStatsModel } from '../../models/UserStats';
import { getItem } from '../../utils/shopItems';
import { createPage, v2Message, Colors } from '../../utils/ui';

const inventoryCommand: Command = {
  name: 'inventory',
  description: 'View your items and balance',
  aliases: ['inv'],
  async execute(client: Client, message: Message, args: string[]) {
    if (!message.guild) return;

    let userStats = await UserStatsModel.findOne({ guildId: message.guild.id, userId: message.author.id });
    if (!userStats) {
      userStats = new UserStatsModel({ guildId: message.guild.id, userId: message.author.id });
    }

    if (userStats.inventory.length === 0) {
      const page = createPage({
        accentColor: Colors.neutral,
        title: `${message.author.username}'s Inventory`,
        subtitle: `Balance: **${userStats.coins.toLocaleString()}** coins`,
        sections: [
          { content: 'Your inventory is empty. You can buy items with the `.shop` command.' },
        ],
      });
      await message.reply(v2Message([page]));
      return;
    }

    const inventoryLines = userStats.inventory.map(invItem => {
      const itemData = getItem(invItem.itemId);
      const name = itemData ? itemData.name : invItem.itemId;
      const desc = itemData ? itemData.description : 'Unknown item';
      return `**${invItem.amount}x** ${name}\n> ${desc}`;
    });

    const page = createPage({
      accentColor: Colors.neutral,
      title: `${message.author.username}'s Inventory`,
      subtitle: `Balance: **${userStats.coins.toLocaleString()}** coins`,
      sections: [
        { content: inventoryLines.join('\n\n') },
      ],
      footer: 'Use .shop to buy more items',
    });

    await message.reply(v2Message([page]));
  }
};

export default inventoryCommand;
