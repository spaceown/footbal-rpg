import { Client, Message } from 'discord.js';
import { Command } from '../../types';
import { UserStatsModel } from '../../models/UserStats';
import { getItem } from '../../utils/shopItems';
import { createPage, v2Message, Colors } from '../../utils/ui';

const buyCommand: Command = {
  name: 'buy',
  description: 'Purchase an item from the market',
  aliases: ['buy'],
  async execute(client: Client, message: Message, args: string[]) {
    if (!message.guild) return;

    if (args.length === 0) {
      message.reply('Please specify an item ID. Example: `.buy golden_boots`\nView item IDs with the `.shop` command.');
      return;
    }

    const itemId = args[0].toLowerCase();
    const item = getItem(itemId);

    if (!item) {
      message.reply(`Item not found: \`${itemId}\`. Check the shop with \`.shop\`.`);
      return;
    }

    let userStats = await UserStatsModel.findOne({ guildId: message.guild.id, userId: message.author.id });
    if (!userStats) {
      userStats = new UserStatsModel({ guildId: message.guild.id, userId: message.author.id });
    }

    if (userStats.coins < item.price) {
      message.reply(`Insufficient coins! Required: **${item.price.toLocaleString()}**, Balance: **${userStats.coins.toLocaleString()}**`);
      return;
    }

    const currentOwned = userStats.inventory.find(i => i.itemId === item.id)?.amount || 0;
    if (item.maxOwn && currentOwned >= item.maxOwn) {
      message.reply(`You can own a maximum of **${item.maxOwn}** of this item.`);
      return;
    }

    userStats.coins -= item.price;

    if (item.category === 'boost' && item.statBoosts) {
      for (const boost of item.statBoosts) {
        (userStats.stats as any)[boost.group][boost.stat] += boost.amount;
      }
    } else {
      const invItem = userStats.inventory.find(i => i.itemId === item.id);
      if (invItem) {
        invItem.amount += 1;
      } else {
        userStats.inventory.push({ itemId: item.id, amount: 1 });
      }
    }

    await userStats.save();

    const page = createPage({
      accentColor: Colors.neutral,
      title: 'Purchase Successful!',
      subtitle: `**${item.name}** purchased successfully.`,
      sections: [
        { content: `Paid: **${item.price.toLocaleString()}** coins\nRemaining Balance: **${userStats.coins.toLocaleString()}** coins` },
        { content: `Item Effect:\n> ${item.description}` },
      ],
      footer: 'Use .inventory to view your inventory',
    });

    await message.reply(v2Message([page]));
  }
};

export default buyCommand;
