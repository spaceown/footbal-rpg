import { Client, Interaction, MessageFlags } from 'discord.js';
import { Component } from '../types';
import { createPage, Colors } from '../utils/ui';

const duelDeclineComponent: Component = {
  customId: 'dueldecline',
  type: 'BUTTON',
  async execute(client: Client, interaction: Interaction) {
    if (!interaction.isButton()) return;

    const parts = interaction.customId.split('_');
    const challengerId = parts[1];
    const targetId = parts[2];

    if (interaction.user.id !== targetId && interaction.user.id !== challengerId) {
      await interaction.reply({ content: 'This offer was not sent to you!', ephemeral: true });
      return;
    }

    const decliner = interaction.user.id === targetId ? `<@${targetId}>` : `<@${challengerId}>`;

    const page = createPage({
      accentColor: Colors.neutral,
      title: 'Duel Cancelled',
      sections: [
        { content: `${decliner} declined or cancelled the duel.` }
      ]
    });

    await interaction.update({
      components: [page] as any,
      flags: MessageFlags.IsComponentsV2 as any,
    });
  }
};

export default duelDeclineComponent;
