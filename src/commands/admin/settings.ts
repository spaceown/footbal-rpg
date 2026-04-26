import { Client, Message, ActionRowBuilder, StringSelectMenuBuilder, EmbedBuilder, PermissionsBitField } from 'discord.js';
import { Command } from '../../types';

export function generateMainMenu() {
  const embed = new EmbedBuilder()
    .setTitle('Guild Settings')
    .setDescription('Please select a setting category to configure from the menu below.')
    .setColor('#2F3136');

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('settingsmenu_main')
    .setPlaceholder('Select a category...')
    .addOptions([
      { label: 'Channels', description: 'Configure Training & Stat Log channels', value: 'channels', emoji: '📺' },
      { label: 'Roles', description: 'Configure Footballer, Manager & Member roles', value: 'roles' }
    ]);

  const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
  return { embeds: [embed], components: [row] };
}

const settingsCommand: Command = {
  name: 'settings',
  description: 'Manage guild settings',
  adminOnly: true,
  async execute(client: Client, message: Message, args: string[]) {
    if (!message.member?.permissions.has(PermissionsBitField.Flags.Administrator)) {
      message.reply('You do not have permission to use this command.');
      return;
    }

    const menuPayload = generateMainMenu();
    await message.reply(menuPayload);
  }
};

export default settingsCommand;
