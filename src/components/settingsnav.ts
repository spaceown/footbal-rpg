import { Client, Interaction } from 'discord.js';
import { Component } from '../types';
import { generateMainMenu } from '../commands/admin/settings';

const settingsNav: Component = {
  customId: 'settingsnav',
  type: 'BUTTON',
  async execute(client: Client, interaction: Interaction) {
    if (!interaction.isButton()) return;
    
    if (interaction.customId === 'settingsnav_back') {
        const payload = generateMainMenu();
        await interaction.update(payload);
    }
  }
};

export default settingsNav;
