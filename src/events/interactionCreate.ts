import { Client, Interaction } from 'discord.js';
import { components } from '../handlers/componentHandler';

export default {
  name: 'interactionCreate',
  once: false,
  async execute(client: Client, interaction: Interaction) {
    if (interaction.isButton() || interaction.isAnySelectMenu() || interaction.isModalSubmit()) {
        const customIdParts = interaction.customId.split('_');
        const componentId = customIdParts[0]; 

        const component = components.get(interaction.customId) || components.get(componentId);
        
        if (!component) return;

        try {
            await component.execute(client, interaction);
        } catch (error) {
            console.error(error);
            if (interaction.isRepliable() && !interaction.replied) {
                interaction.reply({ content: 'There was an error while executing this interaction!', ephemeral: true }).catch(() => {});
            }
        }
    }
  }
}
