import { Client, Interaction } from 'discord.js';
import { Component } from '../types';
import { GuildSettingsModel } from '../models/GuildSettings';

const settingsChannel: Component = {
  customId: 'settingschannel',
  type: 'SELECT_MENU',
  async execute(client: Client, interaction: Interaction) {
    if (!interaction.isChannelSelectMenu()) return;

    let settings = await GuildSettingsModel.findOne({ guildId: interaction.guildId });
    if (!settings) {
      settings = new GuildSettingsModel({ guildId: interaction.guildId });
    }

    const action = interaction.customId.split('_')[1];

    if (action === 'training') {
      settings.trainingChannels = interaction.values;
      await settings.save();
      await interaction.reply({ content: 'Training channels have been successfully updated!', ephemeral: true });
    } else if (action === 'statlog') {
      settings.statLogChannel = interaction.values[0] || '';
      await settings.save();
      await interaction.reply({ content: 'Stat Log channel has been successfully updated!', ephemeral: true });
    }
  }
};

export default settingsChannel;
