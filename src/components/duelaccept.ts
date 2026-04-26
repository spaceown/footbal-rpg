import { Client, Interaction, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } from 'discord.js';
import { Component } from '../types';
import { UserStatsModel, calculateOverall } from '../models/UserStats';
import { duelAttackNarrations, duelGoalNarrations, duelSaveNarrations, randomFrom } from '../utils/scenarios';
import { rollRandomEvent, formatEventField } from '../utils/randomEvents';
import { createPage, Colors } from '../utils/ui';

const DUEL_BET = 2000;

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const duelAcceptComponent: Component = {
  customId: 'duelaccept',
  type: 'BUTTON',
  async execute(client: Client, interaction: Interaction) {
    if (!interaction.isButton()) return;

    const parts = interaction.customId.split('_');
    const challengerId = parts[1];
    const targetId = parts[2];

    if (interaction.user.id !== targetId) {
      await interaction.reply({ content: 'This duel offer is not for you!', ephemeral: true });
      return;
    }

    let challengerStats = await UserStatsModel.findOne({ guildId: interaction.guildId, userId: challengerId });
    let targetStats = await UserStatsModel.findOne({ guildId: interaction.guildId, userId: targetId });

    if (!challengerStats || !targetStats || challengerStats.coins < DUEL_BET || targetStats.coins < DUEL_BET) {
      await interaction.reply({ content: 'One of the players does not have enough coins. Duel cancelled.', ephemeral: true });
      return;
    }

    const challengerUser = await client.users.fetch(challengerId);
    const targetUser = interaction.user;

    challengerStats.coins -= DUEL_BET;
    targetStats.coins -= DUEL_BET;

    challengerStats.cooldowns = challengerStats.cooldowns || { train: null, penalty: null, duel: null };
    challengerStats.cooldowns.duel = new Date();

    const challengerEvent = rollRandomEvent(challengerStats);
    const targetEvent = rollRandomEvent(targetStats);

    await challengerStats.save();
    await targetStats.save();

    await interaction.update({
      components: [
        createPage({
          accentColor: Colors.warning,
          title: 'MATCH STARTING!',
          subtitle: `${challengerUser.username} vs ${targetUser.username}`,
          sections: [
            { content: `Both players put up **${DUEL_BET.toLocaleString()} coins** each.\nThe referee blows the whistle!` }
          ]
        })
      ] as any,
      flags: MessageFlags.IsComponentsV2 as any,
    });

    const cOvr = calculateOverall(challengerStats.stats);
    const tOvr = calculateOverall(targetStats.stats);

    const matchMessage = await interaction.followUp({
      content: 'The match is underway...',
    });

    let scoreC = 0;
    let scoreT = 0;

    const runAttack = async (attacker: any, defender: any, attackerOvr: number, defenderOvr: number) => {
      const baseChance = 0.5;
      const diff = (attackerOvr - defenderOvr) * 0.01;
      const goalChance = Math.max(0.1, Math.min(0.9, baseChance + diff));

      const isGoal = Math.random() < goalChance;

      const buildUp = randomFrom(duelAttackNarrations).replace('{attacker}', attacker.username);
      const conclusion = isGoal ? randomFrom(duelGoalNarrations) : randomFrom(duelSaveNarrations);

      const page = createPage({
        accentColor: Colors.neutral,
        title: 'Match in Progress',
        subtitle: `Score: ${challengerUser.username} **${scoreC} - ${scoreT}** ${targetUser.username}`,
        sections: [
          { content: buildUp },
        ]
      });

      await matchMessage.edit({
        content: null,
        components: [page] as any,
        flags: MessageFlags.IsComponentsV2 as any,
      });

      await sleep(2500);

      const resolvedPage = createPage({
        accentColor: isGoal ? Colors.success : Colors.danger,
        title: isGoal ? 'GOAL!' : 'SAVE!',
        subtitle: `Score: ${challengerUser.username} **${scoreC + (attacker.id === challengerId && isGoal ? 1 : 0)} - ${scoreT + (attacker.id === targetId && isGoal ? 1 : 0)}** ${targetUser.username}`,
        sections: [
          { content: buildUp },
          { content: `**${conclusion}**` },
        ]
      });

      await matchMessage.edit({
        components: [resolvedPage] as any,
        flags: MessageFlags.IsComponentsV2 as any,
      });

      await sleep(2000);
      return isGoal;
    };

    for (let i = 0; i < 3; i++) {
      if (await runAttack(challengerUser, targetUser, cOvr, tOvr)) scoreC++;
      if (await runAttack(targetUser, challengerUser, tOvr, cOvr)) scoreT++;
    }

    let winnerId: string | null = null;
    let winnings = 0;

    if (scoreC > scoreT) {
      winnerId = challengerId;
      winnings = DUEL_BET * 2;
      challengerStats.coins += winnings;
      await challengerStats.save();
    } else if (scoreT > scoreC) {
      winnerId = targetId;
      winnings = DUEL_BET * 2;
      targetStats.coins += winnings;
      await targetStats.save();
    } else {
      challengerStats.coins += DUEL_BET;
      targetStats.coins += DUEL_BET;
      await challengerStats.save();
      await targetStats.save();
    }

    const sections = [];
    if (winnerId) {
      const winnerName = winnerId === challengerId ? challengerUser.username : targetUser.username;
      sections.push({ content: `**${winnerName}** won this exciting match and took **${winnings.toLocaleString()} coins**!` });
    } else {
      sections.push({ content: `The match ended in a draw! Bets refunded.` });
    }

    const cEventField = formatEventField(challengerEvent);
    if (cEventField) {
      sections.push({
        label: `${challengerUser.username} - Post-Match Event`,
        content: cEventField.value
      });
    }

    const tEventField = formatEventField(targetEvent);
    if (tEventField) {
      sections.push({
        label: `${targetUser.username} - Post-Match Event`,
        content: tEventField.value
      });
    }

    const finalPage = createPage({
      accentColor: Colors.primary,
      title: 'MATCH RESULT',
      subtitle: `Score: ${challengerUser.username} **${scoreC} - ${scoreT}** ${targetUser.username}`,
      sections,
    });

    await matchMessage.edit({
      components: [finalPage] as any,
      flags: MessageFlags.IsComponentsV2 as any,
    });
  }
};

export default duelAcceptComponent;
