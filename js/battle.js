/**
 * Battle phase: Gen 2 damage formula, turn order by speed, win/lose.
 */

const BATTLE_LEVEL = 50;

let playerParty = []; // array of { id, currentHp, maxHp, stats, moves }
let aiParty = [];
let playerActive = 0;
let aiActive = 0;
let turnPhase = 'choose-move'; // 'choose-move' | 'resolve' | 'fainted' | 'game-over'
let pendingPlayerMove = null;
let battleMessage = '';
let switchWasAfterFaint = false; // when true, resolveTurnAfterSwitch must not apply damage

function statFromBase(base, level) {
  return Math.floor((2 * base * level) / 100) + 5;
}

function hpFromBase(base, level) {
  return Math.floor((2 * base * level) / 100) + level + 10;
}

function buildBattlePokemon(pokemonId) {
  const p = getPokemonById(pokemonId);
  if (!p) return null;
  const maxHp = hpFromBase(p.baseStats.hp, BATTLE_LEVEL);
  return {
    id: p.id,
    name: p.name,
    types: p.types.slice(),
    maxHp,
    currentHp: maxHp,
    stats: {
      atk: statFromBase(p.baseStats.atk, BATTLE_LEVEL),
      def: statFromBase(p.baseStats.def, BATTLE_LEVEL),
      spa: statFromBase(p.baseStats.spa, BATTLE_LEVEL),
      spd: statFromBase(p.baseStats.spd, BATTLE_LEVEL),
      spe: statFromBase(p.baseStats.spe, BATTLE_LEVEL)
    },
    moveIds: (p.moveIds || []).slice()
  };
}

function initBattle(playerTeamIds, aiTeamIds) {
  playerParty = playerTeamIds.map(function (id) { return buildBattlePokemon(id); }).filter(Boolean);
  aiParty = aiTeamIds.map(function (id) { return buildBattlePokemon(id); }).filter(Boolean);
  playerActive = 0;
  aiActive = 0;
  turnPhase = 'choose-move';
  pendingPlayerMove = null;
  battleMessage = '';
  switchWasAfterFaint = false;
}

function getActivePlayer() {
  return playerParty[playerActive] || null;
}

function getActiveAI() {
  return aiParty[aiActive] || null;
}

function getTypeEffectiveness(attackType, defenderTypes) {
  let mult = 1;
  for (let i = 0; i < defenderTypes.length; i++) {
    const row = TYPE_CHART[attackType];
    const m = (row && row[defenderTypes[i]] !== undefined) ? row[defenderTypes[i]] : 1;
    mult *= m;
  }
  return mult;
}

// Gen 2 critical hit: 6.25% (1/16), 2x damage
const CRIT_CHANCE = 1 / 16;
const CRIT_MULT = 2;

function calcDamage(attacker, defender, moveId) {
  const move = getMoveById(moveId);
  if (!move || move.power === 0) return { damage: 0, crit: false, typeEff: getTypeEffectiveness(move.type, defender.types) };
  const category = getMoveCategory(move.type);
  const attackStat = category === 'physical' ? attacker.stats.atk : attacker.stats.spa;
  const defenseStat = category === 'physical' ? defender.stats.def : defender.stats.spd;
  const typeEff = getTypeEffectiveness(move.type, defender.types);
  if (typeEff === 0) return { damage: 0, crit: false, typeEff: 0 };
  const stab = attacker.types.indexOf(move.type) !== -1 ? 1.5 : 1;
  const random = 85 + Math.floor(Math.random() * 16);
  const crit = Math.random() < CRIT_CHANCE;
  let damage = ((((2 * BATTLE_LEVEL / 5 + 2) * attackStat * move.power / defenseStat) / 50) + 2);
  damage *= stab * typeEff * random / 100;
  if (crit) damage *= CRIT_MULT;
  damage = Math.floor(damage);
  return { damage: Math.max(1, damage), crit, typeEff };
}

function applyDamage(pokemon, damage) {
  pokemon.currentHp = Math.max(0, pokemon.currentHp - damage);
}

function isFainted(pokemon) {
  return pokemon.currentHp <= 0;
}

function getNextAliveIndex(party, fromIndex) {
  for (let i = 0; i < party.length; i++) {
    const idx = (fromIndex + 1 + i) % party.length;
    if (!isFainted(party[idx])) return idx;
  }
  return -1;
}

function chooseAIMove() {
  const aiPokemon = getActiveAI();
  const playerPokemon = getActivePlayer();
  if (!aiPokemon || !playerPokemon || aiPokemon.moveIds.length === 0) return null;
  const damagingMoves = aiPokemon.moveIds.map(function (id) { return getMoveById(id); }).filter(Boolean).filter(function (m) { return m.power > 0; });
  const withEffect = damagingMoves.filter(function (m) { return getTypeEffectiveness(m.type, playerPokemon.types) > 0; });
  const candidates = withEffect.length > 0 ? withEffect : damagingMoves;
  if (candidates.length === 0) return aiPokemon.moveIds[0];
  let best = candidates[0];
  let bestEff = getTypeEffectiveness(best.type, playerPokemon.types);
  for (let i = 1; i < candidates.length; i++) {
    const eff = getTypeEffectiveness(candidates[i].type, playerPokemon.types);
    if (eff > bestEff || (eff === bestEff && (candidates[i].power || 0) > (best.power || 0))) {
      best = candidates[i];
      bestEff = eff;
    }
  }
  const moveId = best.id;
  const idx = aiPokemon.moveIds.indexOf(moveId);
  return aiPokemon.moveIds[idx >= 0 ? idx : 0];
}

function effectivenessText(typeEff) {
  if (typeEff === 0) return "It doesn't affect them!";
  if (typeEff >= 2) return "It's super effective!";
  if (typeEff <= 0.5) return "It's not very effective...";
  return "";
}

function resolveTurn(playerMoveId) {
  const aiMoveId = chooseAIMove();
  const playerPokemon = getActivePlayer();
  const aiPokemon = getActiveAI();
  if (!playerPokemon || !aiPokemon) return;

  const playerMove = getMoveById(playerMoveId);
  const aiMove = getMoveById(aiMoveId);
  const playerFirst = playerPokemon.stats.spe > aiPokemon.stats.spe ||
    (playerPokemon.stats.spe === aiPokemon.stats.spe && Math.random() < 0.5);

  const firstPokemon = playerFirst ? playerPokemon : aiPokemon;
  const secondPokemon = playerFirst ? aiPokemon : playerPokemon;
  const firstMoveId = playerFirst ? playerMoveId : aiMoveId;
  const secondMoveId = playerFirst ? aiMoveId : playerMoveId;
  const firstIsPlayer = playerFirst;

  var messageLines = [];

  function doHit(attacker, defender, moveId, isPlayerAttacker) {
    const move = getMoveById(moveId);
    const result = calcDamage(attacker, defender, moveId);
    const d = result.damage;
    const parts = [];
    parts.push(attacker.name + ' used ' + (move ? move.name : '?') + '!');
    if (d > 0) {
      applyDamage(defender, d);
      var effText = effectivenessText(result.typeEff);
      if (effText) parts.push(effText);
      if (result.crit) parts.push("A critical hit!");
      parts.push(defender.name + ' took ' + d + ' damage!');
    } else {
      parts.push(effectivenessText(result.typeEff));
    }
    messageLines.push(parts.join(' '));
  }

  doHit(firstPokemon, secondPokemon, firstMoveId, firstIsPlayer);
  if (!isFainted(secondPokemon)) {
    doHit(secondPokemon, firstPokemon, secondMoveId, !firstIsPlayer);
  }
  battleMessage = messageLines.join('\n');

  if (isFainted(playerPokemon)) {
    turnPhase = 'fainted';
    const next = getNextAliveIndex(playerParty, playerActive);
    if (next === -1) turnPhase = 'game-over';
    return;
  }
  if (isFainted(aiPokemon)) {
    const next = getNextAliveIndex(aiParty, aiActive);
    if (next === -1) {
      turnPhase = 'game-over';
    } else {
      aiActive = next;
      turnPhase = 'choose-move';
    }
    return;
  }
  turnPhase = 'choose-move';
}

function setPlayerMove(moveId) {
  if (turnPhase !== 'choose-move') return false;
  const p = getActivePlayer();
  if (!p || !p.moveIds.includes(moveId)) return false;
  pendingPlayerMove = moveId;
  resolveTurn(moveId);
  return true;
}

function resolveTurnAfterSwitch() {
  if (turnPhase === 'fainted') return;
  if (switchWasAfterFaint) {
    switchWasAfterFaint = false;
    return;
  }
  const aiMoveId = chooseAIMove();
  const playerPokemon = getActivePlayer();
  const aiPokemon = getActiveAI();
  if (!playerPokemon || !aiPokemon || !aiMoveId) {
    turnPhase = 'choose-move';
    return;
  }
  var move = getMoveById(aiMoveId);
  var result = calcDamage(aiPokemon, playerPokemon, aiMoveId);
  const d = result.damage;
  battleMessage = aiPokemon.name + ' used ' + (move ? move.name : '?') + '!';
  if (d > 0) {
    applyDamage(playerPokemon, d);
    var effText = effectivenessText(result.typeEff);
    if (effText) battleMessage += ' ' + effText;
    if (result.crit) battleMessage += ' A critical hit!';
    battleMessage += ' ' + playerPokemon.name + ' took ' + d + ' damage!';
  } else {
    battleMessage += ' ' + effectivenessText(result.typeEff);
  }
  if (isFainted(playerPokemon)) {
    const next = getNextAliveIndex(playerParty, playerActive);
    turnPhase = next === -1 ? 'game-over' : 'fainted';
    return;
  }
  turnPhase = 'choose-move';
}

function getBattleMessage() {
  return battleMessage;
}

function switchPlayerActive(index, afterFaint) {
  if (index === playerActive) return false;
  if (index < 0 || index >= playerParty.length) return false;
  if (isFainted(playerParty[index])) return false;
  if (afterFaint === true) switchWasAfterFaint = true;
  playerActive = index;
  turnPhase = 'choose-move';
  return true;
}

function getPlayerParty() {
  return playerParty;
}

function getAiParty() {
  return aiParty;
}

function getTurnPhase() {
  return turnPhase;
}

function getPlayerActiveIndex() {
  return playerActive;
}

function getAiActiveIndex() {
  return aiActive;
}

function setAiActiveIndex(idx) {
  if (idx >= 0 && idx < aiParty.length) aiActive = idx;
}

function setPlayerActiveIndex(idx) {
  if (idx >= 0 && idx < playerParty.length) playerActive = idx;
}

function getGameResult() {
  if (turnPhase !== 'game-over') return null;
  const playerLost = getNextAliveIndex(playerParty, -1) === -1;
  return playerLost ? 'lose' : 'win';
}
