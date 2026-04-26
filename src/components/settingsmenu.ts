import { Client, Interaction, ActionRowBuilder, ChannelSelectMenuBuilder, RoleSelectMenuBuilder, ChannelType, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js';
import { Component } from '../types';

const settingsMenu: Component = {
    customId: 'settingsmenu',
    type: 'SELECT_MENU',
    async execute(client: Client, interaction: Interaction) {
        if (!interaction.isStringSelectMenu()) return;

        const value = interaction.values[0];

        const backButton = new ButtonBuilder()
            .setCustomId('settingsnav_back')
            .setLabel('Back to Main Menu')
            .setStyle(ButtonStyle.Secondary);

        const btnRow = new ActionRowBuilder<ButtonBuilder>().addComponents(backButton);

        if (value === 'channels') {
            const embed = new EmbedBuilder()
                .setTitle('Channel Settings')
                .setDescription('Select the channels you want to use for the bot features below. The changes are saved automatically.')
                .setColor(0x2B2D31);

            const trainingSelect = new ChannelSelectMenuBuilder()
                .setCustomId('settingschannel_training')
                .setPlaceholder('Select Training Channels...')
                .setMinValues(0)
                .setMaxValues(10)
                .addChannelTypes(ChannelType.GuildText, ChannelType.GuildVoice);

            const statLogSelect = new ChannelSelectMenuBuilder()
                .setCustomId('settingschannel_statlog')
                .setPlaceholder('Select Stat Log Channel...')
                .setMinValues(0)
                .setMaxValues(1)
                .addChannelTypes(ChannelType.GuildText);

            const trainingRow = new ActionRowBuilder<ChannelSelectMenuBuilder>().addComponents(trainingSelect);
            const logRow = new ActionRowBuilder<ChannelSelectMenuBuilder>().addComponents(statLogSelect);

            await interaction.update({ embeds: [embed], components: [trainingRow, logRow, btnRow] });

        } else if (value === 'roles') {
            const embed = new EmbedBuilder()
                .setTitle('Role Settings')
                .setDescription('Select the roles you want to use for the bot features below. The changes are saved automatically.')
                .setColor(0x2B2D31);

            const footballerSelect = new RoleSelectMenuBuilder()
                .setCustomId('settingsrole_footballer')
                .setPlaceholder('Select Footballer Role...')
                .setMinValues(0)
                .setMaxValues(1);

            const managerSelect = new RoleSelectMenuBuilder()
                .setCustomId('settingsrole_manager')
                .setPlaceholder('Select Manager Role...')
                .setMinValues(0)
                .setMaxValues(1);

            const memberSelect = new RoleSelectMenuBuilder()
                .setCustomId('settingsrole_member')
                .setPlaceholder('Select Member Role...')
                .setMinValues(0)
                .setMaxValues(1);

            const fbRow = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(footballerSelect);
            const mgRow = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(managerSelect);
            const mbRow = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(memberSelect);

            await interaction.update({ embeds: [embed], components: [fbRow, mgRow, mbRow, btnRow] });
        }
    }
};

export default settingsMenu;
