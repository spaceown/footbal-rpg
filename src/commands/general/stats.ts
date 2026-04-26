import { Client, Message } from 'discord.js';
import { Command } from '../../types';
import { UserStatsModel, calculateOverall } from '../../models/UserStats';
import { createPage, v2Message, Colors } from '../../utils/ui';

function pad(str: string, length: number): string {
  return str.padEnd(length, ' ');
}

const statsCommand: Command = {
  name: 's',
  description: 'View player statistics',
  aliases: ['stats', 'stat'],
  async execute(client: Client, message: Message, args: string[]) {
    if (!message.guild) return;

    const target = message.mentions.users.first() || message.author;
    const userStats = await UserStatsModel.findOne({ guildId: message.guild.id, userId: target.id });

    if (!userStats) {
      message.reply(`${target.username} has no recorded stats.`);
      return;
    }

    const s = userStats.stats;
    const overall = calculateOverall(s);

    const c1Len = 18;
    const c2Len = 18;

    const row1 = [
      `${pad('ATTACK', c1Len)}${pad('DEFENSE', c2Len)}SKILL`,
      `${pad(`Finishing: ${s.attack.finishing}`, c1Len)}${pad(`Tackling: ${s.defense.tackling}`, c2Len)}Dribbling: ${s.skill.dribbling}`,
      `${pad(`Heading: ${s.attack.heading}`, c1Len)}${pad(`Marking: ${s.defense.marking}`, c2Len)}Ball Control: ${s.skill.ballControl}`,
      `${pad(`Long Shots: ${s.attack.longShots}`, c1Len)}${pad(`Interceptions: ${s.defense.interceptions}`, c2Len)}Passing: ${s.skill.passing}`
    ].join('\n');

    const row2 = [
      `${pad('POWER', c1Len)}${pad('MOVEMENT', c2Len)}MENTALITY`,
      `${pad(`Shot Power: ${s.power.shotPower}`, c1Len)}${pad(`Acceleration: ${s.movement.acceleration}`, c2Len)}Vision: ${s.mentality.vision}`,
      `${pad(`Jumping: ${s.power.jumping}`, c1Len)}${pad(`Sprint Speed: ${s.movement.sprintSpeed}`, c2Len)}Positioning: ${s.mentality.positioning}`,
      `${pad(`Stamina: ${s.power.stamina}`, c1Len)}${pad(`Agility: ${s.movement.agility}`, c2Len)}Composure: ${s.mentality.composure}`,
      `${pad(`Strength: ${s.power.strength}`, c1Len)}`
    ].join('\n');

    const row3 = [
      `GOALKEEPER`,
      `Diving: ${s.goalkeeper.diving}`,
      `Handling: ${s.goalkeeper.handling}`,
      `Reflexes: ${s.goalkeeper.reflexes}`
    ].join('\n');

    const page = createPage({
      accentColor: Colors.neutral,
      title: `${target.username} — Player Profile`,
      subtitle: `OVR (Overall): **${overall}** | Balance: **${userStats.coins.toLocaleString()}** coins`,
      sections: [
        { content: `\`\`\`\n${row1}\n\`\`\`` },
        { content: `\`\`\`\n${row2}\n\`\`\`` },
        { content: `\`\`\`\n${row3}\n\`\`\`` },
      ],
      footer: 'Actel Statistics Engine',
    });

    await message.reply(v2Message([page]));
  }
};

export default statsCommand;
