import { Client, Message, PermissionsBitField } from 'discord.js';
import { Command } from '../../types';
import { GuildSettingsModel } from '../../models/GuildSettings';
import { createPage, v2Message, Colors } from '../../utils/ui';

const settingsCommand: Command = {
  name: 'settings',
  description: 'Configure server settings',
  aliases: ['config'],
  async execute(client: Client, message: Message, args: string[]) {
    if (!message.guild) return;

    if (!message.member?.permissions.has(PermissionsBitField.Flags.Administrator)) {
      message.reply('You need Administrator permission to use this command.');
      return;
    }

    let settings = await GuildSettingsModel.findOne({ guildId: message.guild.id });
    if (!settings) {
      settings = new GuildSettingsModel({ guildId: message.guild.id });
    }

    if (args.length === 0) {
      const page = createPage({
        accentColor: Colors.neutral,
        title: 'Server Settings',
        subtitle: 'Usage: `.settings <setting> <value>`',
        sections: [
          {
            label: 'Current Settings',
            content: `**Manager Role:** ${settings.roles?.manager ? `<@&${settings.roles.manager}>` : 'Not set'}\n**Stat Log Channel:** ${settings.statLogChannel ? `<#${settings.statLogChannel}>` : 'Not set'}`
          },
          {
            label: 'How to Change',
            content: `\`.settings manager @role\` — Set the role that can add/remove stats\n\`.settings log #channel\` — Set the channel for staff action logs`
          }
        ]
      });

      await message.reply(v2Message([page]));
      return;
    }

    const setting = args[0].toLowerCase();

    if (setting === 'manager') {
      const role = message.mentions.roles.first();
      if (!role) {
        message.reply('Please mention a role. Example: `.settings manager @Role`');
        return;
      }

      if (!settings.roles) settings.roles = {};
      settings.roles.manager = role.id;
      await settings.save();

      const page = createPage({
        accentColor: Colors.neutral,
        title: 'Settings Updated',
        sections: [{ content: `Manager role successfully set to ${role}.` }],
      });
      await message.reply(v2Message([page]));
      return;
    }

    if (setting === 'log') {
      const channel = message.mentions.channels.first();
      if (!channel || !channel.isTextBased()) {
        message.reply('Please mention a text channel. Example: `.settings log #channel`');
        return;
      }

      settings.statLogChannel = channel.id;
      await settings.save();

      const page = createPage({
        accentColor: Colors.neutral,
        title: 'Settings Updated',
        sections: [{ content: `Stat log channel successfully set to ${channel}.` }],
      });
      await message.reply(v2Message([page]));
      return;
    }

    message.reply('Invalid setting. Use `.settings` to see options.');
  }
};

export default settingsCommand;
