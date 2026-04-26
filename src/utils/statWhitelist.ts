export const statGroups: Record<string, string[]> = {
  attack: ['finishing', 'heading', 'longShots'],
  defense: ['tackling', 'marking', 'interceptions'],
  skill: ['dribbling', 'ballControl', 'passing'],
  power: ['shotPower', 'jumping', 'stamina', 'strength'],
  movement: ['acceleration', 'sprintSpeed', 'agility'],
  mentality: ['vision', 'positioning', 'composure'],
  goalkeeper: ['diving', 'handling', 'reflexes']
};

export const allStats = Object.values(statGroups).flat();

export const findStatGroup = (statName: string): string | null => {
  const normalized = statName.toLowerCase();
  for (const [group, stats] of Object.entries(statGroups)) {
    if (stats.map(s => s.toLowerCase()).includes(normalized)) {
      return group;
    }
  }
  return null;
};

export const normalizeStatName = (statName: string): string | null => {
    const group = findStatGroup(statName);
    if (!group) return null;
    const normalized = statName.toLowerCase();
    return statGroups[group].find(s => s.toLowerCase() === normalized) || null;
}
