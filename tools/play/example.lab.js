// How far from a castle does each level 1 troop start its attack, when it walks straight at it?
const rows = [];
for (const id of ["hu_peasant", "hu_knight", "ou_marauder", "ou_hunter", "hu_archer", "hu_mage", "hu_rifleman"]) {
  await lab.clear();
  const castle = await lab.add(lab.foe, "o_castle", 1, 11, 4);
  const troop = await lab.add(lab.me, id, 1, 4, 4);
  await lab.walk(troop, [4, 5, 6, 7, 8, 9, 10, 11].map((x) => [x, 4]));
  const attack = () => lab.log.find((entry) => entry.mode === "start_attack");
  await lab.step(12_000, attack);
  const { attackRange, radius } = troop.structure;
  rows.push({ id, attackRange, longestPossible: attackRange + radius + castle.structure.radius, attacksFrom: Math.round(attack().distance) });
}
return rows;
