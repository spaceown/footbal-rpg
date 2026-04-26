import { UserStatsModel } from '../models/UserStats';
import { GuildSettingsModel } from '../models/GuildSettings';
import { findStatGroup, normalizeStatName } from '../utils/statWhitelist';
import { Client, TextChannel, EmbedBuilder } from 'discord.js';

export const handleStatTraining = async (client: Client, guildId: string, userId: string, channelId: string, content: string) => {
    const settings = await GuildSettingsModel.findOne({ guildId });
    if (!settings || !settings.trainingChannels.includes(channelId)) return false;

    const match = content.match(/^\+(\d+)\s+([a-zA-Z\s]+)$/);
    if (!match) return false;

    const amount = parseInt(match[1]);
    if (amount <= 0 || amount > 10) return false;
    
    const statInput = match[2].trim().replace(/\s+/g, '');
    const statName = normalizeStatName(statInput);
    const groupName = findStatGroup(statInput);

    if (!statName || !groupName) return false;

    let userStats = await UserStatsModel.findOne({ guildId, userId });
    if (!userStats) {
        userStats = new UserStatsModel({ guildId, userId });
    }

    (userStats.stats as any)[groupName][statName] += amount;
    await userStats.save();

    if (settings.statLogChannel) {
        try {
            const logChannel = await client.channels.fetch(settings.statLogChannel) as TextChannel;
            if (logChannel) {
                const embed = new EmbedBuilder()
                    .setTitle('Stat Training Logged')
                    .setDescription(`<@${userId}> gained **+${amount} ${statName}** in <#${channelId}>.`)
                    .setColor(0x2B2D31)
                    .setTimestamp();
                await logChannel.send({ embeds: [embed] });
            }
        } catch (e) {
            console.error('Failed to send log:', e);
        }
    }

    return true;
}
