/**
 * Draft phase: pool, player team, AI team, alternating picks.
 */

const TEAM_SIZE = 3;

let draftPool = [];
let playerTeam = [];
let aiTeam = [];
let currentPick = 'player'; // 'player' | 'ai'

function getDraftState() {
  return {
    draftPool: draftPool.slice(),
    playerTeam: playerTeam.slice(),
    aiTeam: aiTeam.slice(),
    currentPick,
    isComplete: playerTeam.length === TEAM_SIZE && aiTeam.length === TEAM_SIZE
  };
}

function startDraft() {
  draftPool = POKEMON.map(function (p) { return p.id; });
  playerTeam = [];
  aiTeam = [];
  currentPick = 'player';
}

function baseStatTotal(pokemonId) {
  const p = getPokemonById(pokemonId);
  if (!p) return 0;
  const s = p.baseStats;
  return s.hp + s.atk + s.def + s.spa + s.spd + s.spe;
}

function aiPick() {
  if (draftPool.length === 0 || aiTeam.length >= TEAM_SIZE) return null;
  // Prefer highest base stat total
  let bestId = draftPool[0];
  let bestBST = baseStatTotal(bestId);
  for (let i = 1; i < draftPool.length; i++) {
    const id = draftPool[i];
    const bst = baseStatTotal(id);
    if (bst > bestBST) {
      bestBST = bst;
      bestId = id;
    }
  }
  return bestId;
}

function removeFromPool(id) {
  const idx = draftPool.indexOf(id);
  if (idx !== -1) draftPool.splice(idx, 1);
}

function pickPokemon(pokemonId) {
  if (currentPick !== 'player' || playerTeam.length >= TEAM_SIZE) return false;
  if (!draftPool.includes(pokemonId)) return false;
  removeFromPool(pokemonId);
  playerTeam.push(pokemonId);
  currentPick = 'ai';
  return true;
}

function pickPokemonAI() {
  if (currentPick !== 'ai' || aiTeam.length >= TEAM_SIZE) return null;
  const id = aiPick();
  if (!id) return null;
  removeFromPool(id);
  aiTeam.push(id);
  currentPick = 'player';
  return id;
}

function getTeamsForBattle() {
  return {
    playerTeam: playerTeam.slice(),
    aiTeam: aiTeam.slice()
  };
}
