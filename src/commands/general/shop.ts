import { Client, Message, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder, MessageFlags } from 'discord.js';
import { Command } from '../../types';
import { shopItems } from '../../utils/shopItems';
import { createPage, Colors } from '../../utils/ui';

const shopCommand: Command = {
  name: 'shop',
  description: 'Browse the Actel Market',
  aliases: ['market', 'store'],
  async execute(client: Client, message: Message, args: string[]) {
    const boosts = shopItems.filter(i => i.category === 'boost');

    const formatList = (items: typeof shopItems) => items.map(i =>
      `**${i.name}** — \`${i.id}\`\n> ${i.description}\n> **${i.price.toLocaleString()}** coins`
    ).join('\n\n');

    const menu = new StringSelectMenuBuilder()
      .setCustomId('shopcategory')
      .setPlaceholder('Select a category...')
      .addOptions(
        new StringSelectMenuOptionBuilder()
          .setLabel('Permanent Boosts')
          .setDescription('Items that permanently increase your stats')
          .setValue('boost'),
        new StringSelectMenuOptionBuilder()
          .setLabel('Consumables')
          .setDescription('Temporary effects or bonuses')
          .setValue('consumable'),
        new StringSelectMenuOptionBuilder()
          .setLabel('Protective Items')
          .setDescription('Items that protect you from negative events')
          .setValue('protection'),
      );

    const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(menu);

    const page = createPage({
      accentColor: Colors.neutral,
      title: 'Actel Market — Permanent Boosts',
      subtitle: 'Use `.buy <item_id>` to purchase an item',
      sections: [
        { content: formatList(boosts) },
      ],
      footer: 'Browse categories below',
      components: [row],
    });

    await message.reply({
      components: [page],
      flags: MessageFlags.IsComponentsV2 as any,
    });
  }
};

export default shopCommand;
