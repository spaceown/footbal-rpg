import { Client, Message } from 'discord.js';
import { Command } from '../../types';
import { UserStatsModel, calculateOverall } from '../../models/UserStats';
import { createPage, v2Message, Colors } from '../../utils/ui';

const topCommand: Command = {
  name: 'top',
  description: 'Lists the best players on this server',
  aliases: ['top10'],
  async execute(client: Client, message: Message, args: string[]) {
    if (!message.guild) return;

    const allUsers = await UserStatsModel.find({ guildId: message.guild.id });
    
    if (allUsers.length === 0) {
      message.reply('No players with stats on this server yet.');
      return;
    }

    const ranked = allUsers.map(u => ({
      userId: u.userId,
      ovr: calculateOverall(u.stats),
      coins: u.coins
    })).sort((a, b) => b.ovr - a.ovr || b.coins - a.coins).slice(0, 10);

    const lines = ranked.map((r, i) => {
      const medal = i === 0 ? '1st' : i === 1 ? '2nd' : i === 2 ? '3rd' : `\`${i + 1}.\``;
      return `${medal} <@${r.userId}>\n> OVR: **${r.ovr}** | Coins: **${r.coins.toLocaleString()}**`;
    });

    const page = createPage({
      accentColor: Colors.neutral,
      title: 'Server Leaderboard',
      subtitle: 'Top 10 players by Overall Rating (OVR)',
      sections: [
        { content: lines.join('\n\n') }
      ],
      footer: 'Use .leaderboard for global rankings',
    });

    await message.reply(v2Message([page]));
  }
};

export default topCommand;
