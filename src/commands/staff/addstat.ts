import { Client, Message, PermissionsBitField, TextChannel } from 'discord.js';
import { Command } from '../../types';
import { UserStatsModel } from '../../models/UserStats';
import { GuildSettingsModel } from '../../models/GuildSettings';
import { findStatGroup, normalizeStatName } from '../../utils/statWhitelist';
import { createPage, v2Message, Colors } from '../../utils/ui';

const addStatCommand: Command = {
  name: 'add',
  description: 'Add stats to a player',
  aliases: ['add'],
  async execute(client: Client, message: Message, args: string[]) {
    if (!message.guild) {
      message.reply('This command can only be used in a server.');
      return;
    }

    if (!message.member?.permissions.has(PermissionsBitField.Flags.Administrator)) {
      const settings = await GuildSettingsModel.findOne({ guildId: message.guild.id });
      const isStaff = settings?.roles?.manager && message.member?.roles.cache.has(settings.roles.manager);
      if (!isStaff) {
        message.reply('You do not have permission to use this command.');
        return;
      }
    }

    const target = message.mentions.users.first();
    if (!target) {
      message.reply('Usage: `.add @user +1 Finishing <reason>`');
      return;
    }

    const amountStr = args.find(arg => arg.startsWith('+'));
    const amount = amountStr ? parseInt(amountStr.replace('+', '')) : null;

    if (!amount || amount <= 0) {
      message.reply('Please enter a valid amount (e.g: `+1`).');
      return;
    }

    const statIndex = args.findIndex(arg => arg === amountStr) + 1;
    if (statIndex >= args.length) {
      message.reply('Please enter a stat name after the amount.');
      return;
    }

    const rawStatAndReason = args.slice(statIndex).join(' ');
    const parts = rawStatAndReason.split(' ');
    let statInput = parts[0];
    let reason = parts.slice(1).join(' ');

    if (parts.length > 1) {
      const potentialTwoWord = parts[0] + parts[1];
      if (normalizeStatName(potentialTwoWord)) {
        statInput = potentialTwoWord;
        reason = parts.slice(2).join(' ');
      }
    }

    const statName = normalizeStatName(statInput);
    const groupName = findStatGroup(statInput);

    if (!statName || !groupName) {
      message.reply(`Invalid stat name: \`${statInput}\`. Please use a valid English database name (e.g: finishing).`);
      return;
    }

    let userStats = await UserStatsModel.findOne({ guildId: message.guild.id, userId: target.id });
    if (!userStats) {
      userStats = new UserStatsModel({ guildId: message.guild.id, userId: target.id });
    }

    (userStats.stats as any)[groupName][statName] += amount;
    await userStats.save();

    const page = createPage({
      accentColor: Colors.success,
      title: 'Stat Added',
      sections: [
        { content: `${target} had **+${amount} ${statName}** added.` },
        { content: `Reason: ${reason || 'Not specified'}` },
      ],
    });

    await message.reply(v2Message([page]));

    const settings = await GuildSettingsModel.findOne({ guildId: message.guild.id });
    if (settings?.statLogChannel) {
      try {
        const logChannel = await client.channels.fetch(settings.statLogChannel) as TextChannel;
        if (logChannel) {
          const logPage = createPage({
            accentColor: Colors.warning,
            title: 'Staff Action (Stat Addition)',
            sections: [
              { content: `Staff <@${message.author.id}> added **+${amount} ${statName}** to <@${target.id}>.` },
              { content: `Reason: ${reason || 'None'}` },
            ],
          });
          await logChannel.send(v2Message([logPage]));
        }
      } catch (e) {
        console.error(e);
      }
    }
  }
};

export default addStatCommand;
