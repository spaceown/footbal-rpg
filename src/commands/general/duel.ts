import { Client, Message, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } from 'discord.js';
import { Command } from '../../types';
import { UserStatsModel } from '../../models/UserStats';
import { createPage, Colors } from '../../utils/ui';

const DUEL_COOLDOWN_MS = 30 * 60 * 1000;
const DUEL_BET = 2000;

const duelCommand: Command = {
  name: 'duel',
  description: 'Challenge another player to a 1v1 match!',
  aliases: ['vs', 'challenge', 'duello'],
  async execute(client: Client, message: Message, args: string[]) {
    if (!message.guild) return;

    const target = message.mentions.users.first();
    if (!target) {
      message.reply('Please mention a player to challenge. Usage: `.duel @user`');
      return;
    }

    if (target.id === message.author.id) {
      message.reply('You cannot duel yourself.');
      return;
    }

    if (target.bot) {
      message.reply('You cannot duel bots.');
      return;
    }

    let challengerStats = await UserStatsModel.findOne({ guildId: message.guild.id, userId: message.author.id });
    if (!challengerStats) {
      challengerStats = new UserStatsModel({ guildId: message.guild.id, userId: message.author.id });
      await challengerStats.save();
    }

    if (challengerStats.cooldowns?.duel) {
      const timeSince = Date.now() - new Date(challengerStats.cooldowns.duel).getTime();
      if (timeSince < DUEL_COOLDOWN_MS) {
        const remaining = DUEL_COOLDOWN_MS - timeSince;
        const minutes = Math.ceil(remaining / 60000);
        message.reply(`You need to rest before the next duel. Try again in **${minutes} minutes**.`);
        return;
      }
    }

    let targetStats = await UserStatsModel.findOne({ guildId: message.guild.id, userId: target.id });
    if (!targetStats) {
      targetStats = new UserStatsModel({ guildId: message.guild.id, userId: target.id });
      await targetStats.save();
    }

    if (challengerStats.coins < DUEL_BET) {
      message.reply(`You need at least **${DUEL_BET.toLocaleString()} coins** to duel. Balance: **${challengerStats.coins.toLocaleString()}**`);
      return;
    }

    if (targetStats.coins < DUEL_BET) {
      message.reply(`${target.username} does not have enough coins for this bet (Required: **${DUEL_BET.toLocaleString()}**).`);
      return;
    }

    const page = createPage({
      accentColor: Colors.neutral,
      title: 'Duel Challenge',
      subtitle: `<@${target.id}> — ${message.author.username} vs ${target.username}`,
      sections: [
        { content: `**${message.author.username}** challenged **${target.username}** to a 1v1 match.` },
        { content: `Bet: **${DUEL_BET.toLocaleString()}** coins per player\nWinner takes all` },
      ],
      footer: 'This offer expires in 60 seconds',
    });

    const acceptBtn = new ButtonBuilder()
      .setCustomId(`duelaccept_${message.author.id}_${target.id}`)
      .setLabel('Accept')
      .setStyle(ButtonStyle.Success);

    const declineBtn = new ButtonBuilder()
      .setCustomId(`dueldecline_${message.author.id}_${target.id}`)
      .setLabel('Decline')
      .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(acceptBtn, declineBtn);

    await message.reply({
      components: [page, row],
      flags: MessageFlags.IsComponentsV2 as any,
    });
  }
};

export default duelCommand;
