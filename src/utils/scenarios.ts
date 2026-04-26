interface Scenario {
  text: string;
  coinReward: number;
  statGroup?: string;
  statName?: string;
  statGain?: number;
}

export function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const penaltyGoalScenarios: Scenario[] = [
  { text: 'Lifted the ball to the top corner! The goalkeeper didn\'t even flinch.', coinReward: 1500 },
  { text: 'Stayed calm and placed it in the opposite corner!', coinReward: 1200 },
  { text: 'Panenka penalty! The stadium is in awe of this bravery.', coinReward: 2000 },
  { text: 'Perfect shot sent the ball to the roof of the net!', coinReward: 1400 },
  { text: 'The goalkeeper guessed the corner but the shot was so hard he couldn\'t save it.', coinReward: 1600 },
  { text: 'Placed it under the goalkeeper with a chip.', coinReward: 1300 },
  { text: 'Sent it right next to the post, an incredible class!', coinReward: 1700 },
  { text: 'Approached hesitantly and scored by disrupting the goalkeeper\'s balance.', coinReward: 1800 },
];

export const penaltySaveScenarios: Scenario[] = [
  { text: 'The shot was too weak, the goalkeeper controlled it easily.', coinReward: 200 },
  { text: 'The goalkeeper made an amazing reflex save from the corner!', coinReward: 300 },
  { text: 'They guessed the corner, the goalkeeper stretched perfectly.', coinReward: 250 },
  { text: 'Tried a Panenka but the goalkeeper didn\'t move! Incredibly embarrassing.', coinReward: 100 },
  { text: 'Shot towards the goalkeeper\'s feet, the ball went to the corner.', coinReward: 150 },
];

export const penaltyMissScenarios: Scenario[] = [
  { text: 'Shot too hard but the ball came back from the crossbar!', coinReward: 0 },
  { text: 'Kicked the ball completely out... Fans are stunned.', coinReward: 0 },
  { text: 'Support foot slipped and kicked the ball out differently.', coinReward: 0 },
];

export const trainingScenarios: Scenario[] = [
  { text: 'You scored goals in penalty practice for hours. Your finishing sharpened!', coinReward: 1500, statGroup: 'attack', statName: 'finishing', statGain: 1 },
  { text: 'You excelled in special heading training.', coinReward: 1400, statGroup: 'attack', statName: 'heading', statGain: 1 },
  { text: 'You stayed on the field after training to practice long shots.', coinReward: 1600, statGroup: 'attack', statName: 'longShots', statGain: 1 },

  { text: 'You impressed the defense coach with perfectly timed tackles.', coinReward: 1500, statGroup: 'defense', statName: 'tackling', statGain: 1 },
  { text: 'You focused on man-marking in tactical training.', coinReward: 1400, statGroup: 'defense', statName: 'marking', statGain: 1 },
  { text: 'You developed your instincts by intercepting passes in rondo training.', coinReward: 1500, statGroup: 'defense', statName: 'interceptions', statGain: 1 },

  { text: 'You danced between the training cones.', coinReward: 1500, statGroup: 'skill', statName: 'dribbling', statGain: 1 },
  { text: 'The ball stuck to your foot in first-touch training.', coinReward: 1400, statGroup: 'skill', statName: 'ballControl', statGain: 1 },
  { text: 'You delivered pinpoint crosses in long-pass training.', coinReward: 1600, statGroup: 'skill', statName: 'passing', statGain: 1 },

  { text: 'You completed your leg workout in the gym, now your shots are much harder!', coinReward: 1500, statGroup: 'power', statName: 'shotPower', statGain: 1 },
  { text: 'You increased your dominance in aerial balls with jumping exercises.', coinReward: 1400, statGroup: 'power', statName: 'jumping', statGain: 1 },
  { text: 'You finished the endurance run first in the team.', coinReward: 1700, statGroup: 'power', statName: 'stamina', statGain: 1 },
  { text: 'You pushed your limits in weight training.', coinReward: 1600, statGroup: 'power', statName: 'strength', statGain: 1 },

  { text: 'You accelerated incredibly in short-distance explosive runs.', coinReward: 1500, statGroup: 'movement', statName: 'acceleration', statGain: 1 },
  { text: 'You broke the team\'s record in the sprint test!', coinReward: 1800, statGroup: 'movement', statName: 'sprintSpeed', statGain: 1 },
  { text: 'You showed great footwork on the agility ladder.', coinReward: 1400, statGroup: 'movement', statName: 'agility', statGain: 1 },

  { text: 'You watched match tapes and developed your tactical intelligence and vision.', coinReward: 1500, statGroup: 'mentality', statName: 'vision', statGain: 1 },
  { text: 'You were always in the right position in positioning simulation.', coinReward: 1400, statGroup: 'mentality', statName: 'positioning', statGain: 1 },
  { text: 'You were ice-cold under pressure in pass training.', coinReward: 1600, statGroup: 'mentality', statName: 'composure', statGain: 1 },

  { text: 'You flew from post to post to complete goalkeeping training.', coinReward: 1500, statGroup: 'goalkeeper', statName: 'diving', statGain: 1 },
  { text: 'You didn\'t drop a single ball in tough wet-ball training.', coinReward: 1400, statGroup: 'goalkeeper', statName: 'handling', statGain: 1 },
  { text: 'You worked on reflexes against the tennis ball launcher.', coinReward: 1600, statGroup: 'goalkeeper', statName: 'reflexes', statGain: 1 },
];

export const duelAttackNarrations = [
  '**{attacker}** rushes forward with the ball...',
  '**{attacker}** made a great dribble and eliminated the opponent!',
  '**{attacker}** received a perfect through pass towards the penalty area.',
  '**{attacker}** cut inside from the wing and faced the goal...',
  '**{attacker}** found the loose ball and prepared to shoot!',
];

export const duelGoalNarrations = [
  'And goool! The ball meets the net! An incredible finish.',
  'Great shot! The goalkeeper was helpless.',
  'Placed it beautifully in the corner.',
  'Powerful shot and goal! It almost tore through the net.',
  'Perfect shot to catch the goalkeeper off guard.',
];

export const duelSaveNarrations = [
  'But defense intervenes at the last moment! Great tackle.',
  'The goalkeeper stretched incredibly and cleared the ball!',
  'Bad shot! The goalkeeper controls it easily.',
  'The ball grazes the post and goes out! Unlucky moment.',
  'Poor shot, the ball went to the stands.',
];
