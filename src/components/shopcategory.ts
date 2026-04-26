import { Client, Interaction, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder, MessageFlags } from 'discord.js';
import { Component } from '../types';
import { shopItems } from '../utils/shopItems';
import { createPage, Colors } from '../utils/ui';

const shopCategoryComponent: Component = {
  customId: 'shopcategory',
  type: 'SELECT_MENU',
  async execute(client: Client, interaction: Interaction) {
    if (!interaction.isStringSelectMenu()) return;

    const category = interaction.values[0];
    
    let items;
    let title;

    if (category === 'boost') {
      items = shopItems.filter(i => i.category === 'boost');
      title = 'Actel Market — Permanent Boosts';
    } else if (category === 'consumable') {
      items = shopItems.filter(i => i.category === 'consumable' && !i.effect?.startsWith('protect_'));
      title = 'Actel Market — Consumables';
    } else if (category === 'protection') {
      items = shopItems.filter(i => i.category === 'consumable' && i.effect?.startsWith('protect_'));
      title = 'Actel Market — Protective Items';
    } else {
      return;
    }

    const formatList = (itemsToFormat: typeof shopItems) => itemsToFormat.map(i =>
      `**${i.name}** — \`${i.id}\`\n> ${i.description}\n> **${i.price.toLocaleString()}** coin`
    ).join('\n\n');

    const menu = new StringSelectMenuBuilder()
      .setCustomId('shopcategory')
      .setPlaceholder('Select a category...')
      .addOptions(
        new StringSelectMenuOptionBuilder()
          .setLabel('Permanent Boosts')
          .setDescription('Items that permanently increase your stats')
          .setValue('boost')
          .setDefault(category === 'boost'),
        new StringSelectMenuOptionBuilder()
          .setLabel('Consumables')
          .setDescription('Temporary effects or bonuses')
          .setValue('consumable')
          .setDefault(category === 'consumable'),
        new StringSelectMenuOptionBuilder()
          .setLabel('Protective Items')
          .setDescription('Items that protect you from negative events')
          .setValue('protection')
          .setDefault(category === 'protection'),
      );

    const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(menu);

    const page = createPage({
      accentColor: Colors.neutral,
      title,
      subtitle: 'Use `.buy <item_id>` to purchase an item',
      sections: [
        { content: formatList(items) || 'No items available in this category right now.' },
      ],
      footer: 'Browse categories below',
      components: [row],
    });

    await interaction.update({
      components: [page],
      flags: MessageFlags.IsComponentsV2 as any,
    });
  }
};

export default shopCategoryComponent;
