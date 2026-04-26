import { Client, Message } from 'discord.js';
import { Command } from '../../types';
import { UserStatsModel, calculateOverall } from '../../models/UserStats';
import { createPage, v2Message, Colors } from '../../utils/ui';

const leaderboardCommand: Command = {
  name: 'leaderboard',
  description: 'Lists the best players globally',
  aliases: ['lb', 'global'],
  async execute(client: Client, message: Message, args: string[]) {
    const allUsers = await UserStatsModel.find({});
    
    if (allUsers.length === 0) {
      message.reply('No players with stats in the system yet.');
      return;
    }

    const userBest = new Map<string, { ovr: number; coins: number }>();

    for (const u of allUsers) {
      const ovr = calculateOverall(u.stats);
      const existing = userBest.get(u.userId);
      if (!existing || ovr > existing.ovr || (ovr === existing.ovr && u.coins > existing.coins)) {
        userBest.set(u.userId, { ovr, coins: u.coins });
      }
    }

    const ranked = Array.from(userBest.entries())
      .map(([userId, data]) => ({ userId, ...data }))
      .sort((a, b) => b.ovr - a.ovr || b.coins - a.coins)
      .slice(0, 10);

    const lines = await Promise.all(ranked.map(async (r, i) => {
      let username = 'Unknown User';
      try {
        const user = await client.users.fetch(r.userId);
        if (user) username = user.username;
      } catch (e) {
      }

      const medal = i === 0 ? '1st' : i === 1 ? '2nd' : i === 2 ? '3rd' : `\`${i + 1}.\``;
      return `${medal} **${username}**\n> OVR: **${r.ovr}** | Coins: **${r.coins.toLocaleString()}**`;
    }));

    const page = createPage({
      accentColor: Colors.neutral,
      title: 'Global Leaderboard',
      subtitle: 'Top 10 players across all servers',
      sections: [
        { content: lines.join('\n\n') }
      ],
      footer: 'Use .top for server-specific rankings',
    });

    await message.reply(v2Message([page]));
  }
};

export default leaderboardCommand;
