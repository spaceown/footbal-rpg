import { Client, Message } from 'discord.js';
import { Command } from '../../types';
import { UserStatsModel } from '../../models/UserStats';
import { trainingScenarios, randomFrom } from '../../utils/scenarios';
import { rollRandomEvent, formatEventField } from '../../utils/randomEvents';
import { createPage, v2Message, Colors } from '../../utils/ui';

const TRAIN_COOLDOWN_MS = 12 * 60 * 60 * 1000;

const trainCommand: Command = {
  name: 'train',
  description: 'Train to develop your stats and earn coins!',
  aliases: ['training'],
  async execute(client: Client, message: Message, args: string[]) {
    if (!message.guild) return;

    let userStats = await UserStatsModel.findOne({ guildId: message.guild.id, userId: message.author.id });
    if (!userStats) {
      userStats = new UserStatsModel({ guildId: message.guild.id, userId: message.author.id });
    }

    if (userStats.cooldowns?.train) {
      const timeSince = Date.now() - new Date(userStats.cooldowns.train).getTime();
      if (timeSince < TRAIN_COOLDOWN_MS) {
        const remaining = TRAIN_COOLDOWN_MS - timeSince;
        const hours = Math.floor(remaining / 3600000);
        const minutes = Math.ceil((remaining % 3600000) / 60000);
        message.reply(`You're still tired from your last training. Rest! Try again in **${hours} hours ${minutes} minutes**.`);
        return;
      }
    }

    const scenario = randomFrom(trainingScenarios);
    let reward = scenario.coinReward;

    const proteinIdx = userStats.inventory.findIndex(i => i.itemId === 'protein_shake');
    let usedProtein = false;
    if (proteinIdx !== -1) {
      reward *= 2;
      userStats.inventory[proteinIdx].amount -= 1;
      if (userStats.inventory[proteinIdx].amount <= 0) {
        userStats.inventory.splice(proteinIdx, 1);
      }
      usedProtein = true;
    }

    userStats.coins += reward;

    if (scenario.statGroup && scenario.statName && scenario.statGain) {
      (userStats.stats as any)[scenario.statGroup][scenario.statName] += scenario.statGain;
    }

    userStats.cooldowns = userStats.cooldowns || { train: null, penalty: null, duel: null };
    userStats.cooldowns.train = new Date();

    const eventResult = rollRandomEvent(userStats);

    await userStats.save();

    const sections = [];
    sections.push({ content: `_${scenario.text}_` });

    if (usedProtein) {
      sections.push({ content: `**Protein Shake** used! Coins earned doubled.` });
    }

    sections.push({
      content: `Earned: **+${reward.toLocaleString()}** coins\nNew Balance: **${userStats.coins.toLocaleString()}** coins`
    });

    if (scenario.statName) {
      sections.push({
        content: `Stat Increase: **+${scenario.statGain} ${scenario.statName}**`
      });
    }

    const eventField = formatEventField(eventResult);
    if (eventField) {
      sections.push({
        label: eventField.name,
        content: eventField.value
      });
    }

    const page = createPage({
      accentColor: Colors.neutral,
      title: 'Training Session',
      subtitle: `${message.author.username} hits the field!`,
      sections,
    });

    await message.reply(v2Message([page]));
  }
};

export default trainCommand;
