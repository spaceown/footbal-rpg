import { Client, Interaction } from 'discord.js';
import { Component } from '../types';
import { GuildSettingsModel } from '../models/GuildSettings';

const settingsRole: Component = {
  customId: 'settingsrole',
  type: 'SELECT_MENU',
  async execute(client: Client, interaction: Interaction) {
    if (!interaction.isRoleSelectMenu()) return;

    let settings = await GuildSettingsModel.findOne({ guildId: interaction.guildId });
    if (!settings) {
      settings = new GuildSettingsModel({ guildId: interaction.guildId });
    }

    if (!settings.roles) {
      settings.roles = { footballer: '', manager: '', member: '' };
    }

    const action = interaction.customId.split('_')[1];
    const roleId = interaction.values[0] || '';

    if (action === 'footballer') {
      settings.roles.footballer = roleId;
      await settings.save();
      await interaction.reply({ content: 'Footballer role has been successfully updated!', ephemeral: true });
    } else if (action === 'manager') {
      settings.roles.manager = roleId;
      await settings.save();
      await interaction.reply({ content: 'Manager role has been successfully updated!', ephemeral: true });
    } else if (action === 'member') {
      settings.roles.member = roleId;
      await settings.save();
      await interaction.reply({ content: 'Member role has been successfully updated!', ephemeral: true });
    }
  }
};

export default settingsRole;
