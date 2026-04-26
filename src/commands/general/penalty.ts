import { Client, Message } from 'discord.js';
import { Command } from '../../types';
import { UserStatsModel } from '../../models/UserStats';
import { penaltyGoalScenarios, penaltySaveScenarios, penaltyMissScenarios, randomFrom } from '../../utils/scenarios';
import { rollRandomEvent, formatEventField } from '../../utils/randomEvents';
import { createPage, v2Message, Colors } from '../../utils/ui';

const PENALTY_COOLDOWN_MS = 60 * 60 * 1000; // 1 hour

const penaltyCommand: Command = {
  name: 'penalty',
  description: 'Take a penalty shot and earn coins!',
  aliases: ['p'],
  async execute(client: Client, message: Message, args: string[]) {
    if (!message.guild) return;

    let userStats = await UserStatsModel.findOne({ guildId: message.guild.id, userId: message.author.id });
    if (!userStats) {
      userStats = new UserStatsModel({ guildId: message.guild.id, userId: message.author.id });
    }

    if (userStats.cooldowns?.penalty) {
      const timeSince = Date.now() - new Date(userStats.cooldowns.penalty).getTime();
      if (timeSince < PENALTY_COOLDOWN_MS) {
        const remaining = PENALTY_COOLDOWN_MS - timeSince;
        const minutes = Math.ceil(remaining / 60000);
        message.reply(`Your leg is still sore. You can take another penalty in **${minutes} minutes**.`);
        return;
      }
    }

    const charmIdx = userStats.inventory.findIndex(i => i.itemId === 'lucky_charm');
    let goalChance = 0.40;
    let usedCharm = false;

    if (charmIdx !== -1) {
      goalChance = 0.70;
      userStats.inventory[charmIdx].amount -= 1;
      if (userStats.inventory[charmIdx].amount <= 0) {
        userStats.inventory.splice(charmIdx, 1);
      }
      usedCharm = true;
    }

    const roll = Math.random();
    let outcome: 'goal' | 'save' | 'miss';
    
    if (roll < goalChance) {
      outcome = 'goal';
    } else if (roll < goalChance + 0.40) {
      outcome = 'save';
    } else {
      outcome = 'miss';
    }

    let scenario;
    if (outcome === 'goal') scenario = randomFrom(penaltyGoalScenarios);
    else if (outcome === 'save') scenario = randomFrom(penaltySaveScenarios);
    else scenario = randomFrom(penaltyMissScenarios);

    userStats.coins += scenario.coinReward;

    userStats.cooldowns = userStats.cooldowns || { train: null, penalty: null, duel: null };
    userStats.cooldowns.penalty = new Date();

    const eventResult = rollRandomEvent(userStats);

    await userStats.save();

    let resultTitle = '';
    let resultColor = Colors.neutral;
    
    if (outcome === 'goal') {
      resultTitle = 'GOAL!';
      resultColor = Colors.neutral;
    } else if (outcome === 'save') {
      resultTitle = 'SAVE!';
      resultColor = Colors.neutral;
    } else {
      resultTitle = 'MISSED!';
      resultColor = Colors.neutral;
    }

    const sections = [];

    if (usedCharm) {
      sections.push({ content: `**Lucky Charm** used! Goal chance increased to 70%.` });
    }

    sections.push({ content: `_${scenario.text}_` });

    sections.push({ 
      content: `Earned: **+${scenario.coinReward.toLocaleString()}** coins\nNew Balance: **${userStats.coins.toLocaleString()}** coins` 
    });

    const eventField = formatEventField(eventResult);
    if (eventField) {
      sections.push({
        label: eventField.name,
        content: eventField.value
      });
    }

    const page = createPage({
      accentColor: Colors.neutral,
      title: resultTitle,
      subtitle: `${message.author.username} steps up to take the penalty...`,
      sections,
    });

    const msg = await message.reply('Stepping up to take the penalty...');
    
    setTimeout(async () => {
      await msg.edit({ content: null, ...v2Message([page]) });
    }, 2000);
  }
};

export default penaltyCommand;
