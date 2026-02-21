/**
 * Simplified Gen 2 data: type chart, Pokémon, moves.
 * 15 types: Normal, Fire, Water, Electric, Grass, Ice, Fighting, Poison, Ground, Flying, Psychic, Bug, Rock, Ghost, Dragon.
 */

// Type effectiveness: TYPE_CHART[attackingType][defendingType] = multiplier (0, 0.5, 1, 2)
// Gen 2 chart (15 types). Default is 1 when not specified.
const TYPE_CHART = {
  Normal:  { Ghost: 0, Rock: 0.5, Steel: 0.5 },
  Fire:    { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 2, Bug: 2, Rock: 0.5, Dragon: 0.5 },
  Water:   { Fire: 2, Water: 0.5, Grass: 0.5, Ground: 2, Rock: 2, Dragon: 0.5 },
  Electric: { Water: 2, Electric: 0.5, Grass: 0.5, Ground: 0, Flying: 2, Dragon: 0.5 },
  Grass:   { Fire: 0.5, Water: 2, Grass: 0.5, Poison: 0.5, Ground: 2, Flying: 0.5, Bug: 0.5, Rock: 2, Dragon: 0.5 },
  Ice:     { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 0.5, Ground: 2, Flying: 2, Dragon: 2 },
  Fighting: { Flying: 0.5, Poison: 0.5, Psychic: 0.5, Bug: 0.5, Ghost: 0, Rock: 2, Ice: 2 },
  Poison:  { Grass: 2, Poison: 0.5, Ground: 0.5, Rock: 0.5, Ghost: 0.5 },
  Ground:  { Grass: 0.5, Electric: 2, Poison: 2, Flying: 0, Bug: 0.5, Rock: 2 },
  Flying:  { Electric: 0.5, Grass: 2, Fighting: 2, Bug: 2, Rock: 0.5 },
  Psychic: { Fighting: 2, Poison: 2, Psychic: 0.5 },
  Bug:     { Fire: 0.5, Grass: 2, Fighting: 0.5, Poison: 0.5, Flying: 0.5, Psychic: 2, Ghost: 0.5, Rock: 0.5 },
  Rock:    { Fire: 2, Water: 0.5, Grass: 0.5, Fighting: 0.5, Ground: 0.5, Flying: 2, Bug: 2, Ice: 2 },
  Ghost:   { Normal: 0, Psychic: 2, Ghost: 2 },
  Dragon:  { Dragon: 2 },
  Dark:    { Fighting: 0.5, Psychic: 2, Ghost: 2 },
  Fairy:   { Fighting: 2, Poison: 0.5, Steel: 0.5, Fire: 0.5, Dragon: 2 }
};

// Gen 2: physical/special by move type. Types not listed are special (Fire onward in index).
const PHYSICAL_SPECIAL_BY_TYPE = {
  Normal: 'physical', Fighting: 'physical', Flying: 'physical', Poison: 'physical',
  Ground: 'physical', Rock: 'physical', Bug: 'physical', Ghost: 'physical',
  Dark: 'physical'
};
// All others (Fire, Water, Grass, Electric, Psychic, Ice, Dragon) are special

function getMoveCategory(moveType) {
  return PHYSICAL_SPECIAL_BY_TYPE[moveType] || 'special';
}

// Sprite base URL (PokeAPI sprites - national dex number)
const SPRITE_BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

function getSpriteUrl(pokemonId, back) {
  const p = getPokemonById(pokemonId);
  if (!p || p.spriteId == null) return '';
  const path = back ? SPRITE_BASE + '/back/' + p.spriteId + '.png' : SPRITE_BASE + '/' + p.spriteId + '.png';
  return path;
}

// Pokémon: id, name, types[], baseStats, moveIds[], spriteId (national dex for sprites)
const POKEMON = [
  { id: 'chikorita',  name: 'Chikorita',  types: ['Grass'],           baseStats: { hp: 45, atk: 49, def: 65, spa: 49, spd: 65, spe: 45 }, moveIds: ['tackle', 'razor_leaf', 'body_slam', 'synthesis'], spriteId: 152 },
  { id: 'cyndaquil',  name: 'Cyndaquil',  types: ['Fire'],            baseStats: { hp: 39, atk: 52, def: 43, spa: 60, spd: 50, spe: 65 }, moveIds: ['tackle', 'ember', 'quick_attack', 'flame_wheel'], spriteId: 155 },
  { id: 'totodile',   name: 'Totodile',   types: ['Water'],          baseStats: { hp: 50, atk: 65, def: 64, spa: 44, spd: 48, spe: 43 }, moveIds: ['scratch', 'water_gun', 'bite', 'surf'], spriteId: 158 },
  { id: 'pidgey',     name: 'Pidgey',     types: ['Normal', 'Flying'], baseStats: { hp: 40, atk: 45, def: 40, spa: 35, spd: 35, spe: 56 }, moveIds: ['tackle', 'gust', 'quick_attack', 'wing_attack'], spriteId: 16 },
  { id: 'pikachu',    name: 'Pikachu',    types: ['Electric'],       baseStats: { hp: 35, atk: 55, def: 40, spa: 50, spd: 50, spe: 90 }, moveIds: ['tackle', 'thunder_shock', 'quick_attack', 'thunderbolt'], spriteId: 25 },
  { id: 'clefairy',   name: 'Clefairy',   types: ['Normal'],         baseStats: { hp: 70, atk: 45, def: 48, spa: 60, spd: 65, spe: 35 }, moveIds: ['pound', 'body_slam', 'moonblast', 'double_slap'], spriteId: 35 },
  { id: 'machop',     name: 'Machop',     types: ['Fighting'],       baseStats: { hp: 70, atk: 80, def: 50, spa: 35, spd: 35, spe: 35 }, moveIds: ['karate_chop', 'low_kick', 'seismic_toss', 'submission'], spriteId: 66 },
  { id: 'geodude',    name: 'Geodude',    types: ['Rock', 'Ground'], baseStats: { hp: 40, atk: 80, def: 100, spa: 30, spd: 30, spe: 20 }, moveIds: ['tackle', 'rock_throw', 'magnitude', 'earthquake'], spriteId: 74 },
  { id: 'gastly',     name: 'Gastly',     types: ['Ghost', 'Poison'], baseStats: { hp: 30, atk: 35, def: 30, spa: 100, spd: 35, spe: 80 }, moveIds: ['lick', 'shadow_ball', 'sludge_bomb', 'night_shade'], spriteId: 92 },
  { id: 'eevee',      name: 'Eevee',      types: ['Normal'],         baseStats: { hp: 55, atk: 55, def: 50, spa: 45, spd: 65, spe: 55 }, moveIds: ['tackle', 'body_slam', 'quick_attack', 'bite'], spriteId: 133 },
  { id: 'mareep',     name: 'Mareep',     types: ['Electric'],      baseStats: { hp: 55, atk: 40, def: 40, spa: 65, spd: 45, spe: 35 }, moveIds: ['tackle', 'thunder_shock', 'thunderbolt', 'thunder_wave'], spriteId: 179 },
  { id: 'wooper',     name: 'Wooper',     types: ['Water', 'Ground'], baseStats: { hp: 55, atk: 45, def: 45, spa: 25, spd: 25, spe: 15 }, moveIds: ['water_gun', 'slam', 'earthquake', 'surf'], spriteId: 194 },
  { id: 'houndour',   name: 'Houndour',   types: ['Dark', 'Fire'],   baseStats: { hp: 45, atk: 60, def: 30, spa: 80, spd: 50, spe: 65 }, moveIds: ['ember', 'bite', 'flame_wheel', 'crunch'], spriteId: 228 },
  { id: 'larvitar',   name: 'Larvitar',   types: ['Rock', 'Ground'], baseStats: { hp: 50, atk: 64, def: 50, spa: 45, spd: 50, spe: 41 }, moveIds: ['bite', 'rock_slide', 'earthquake', 'hyper_beam'], spriteId: 246 }
];

// Moves: id, name, type, power (0 = status/non-damaging), category optional (derived from type if missing)
const MOVES = {
  tackle:      { id: 'tackle',      name: 'Tackle',      type: 'Normal',  power: 35 },
  scratch:     { id: 'scratch',     name: 'Scratch',     type: 'Normal',  power: 40 },
  pound:       { id: 'pound',       name: 'Pound',       type: 'Normal',  power: 40 },
  body_slam:   { id: 'body_slam',   name: 'Body Slam',   type: 'Normal',  power: 85 },
  double_slap: { id: 'double_slap', name: 'Double Slap', type: 'Normal',  power: 15 },
  quick_attack:{ id: 'quick_attack',name: 'Quick Attack',type: 'Normal',  power: 40 },
  razor_leaf: { id: 'razor_leaf',  name: 'Razor Leaf',  type: 'Grass',   power: 55 },
  synthesis:   { id: 'synthesis',   name: 'Synthesis',   type: 'Grass',   power: 0 },
  ember:       { id: 'ember',       name: 'Ember',       type: 'Fire',    power: 40 },
  flame_wheel: { id: 'flame_wheel', name: 'Flame Wheel', type: 'Fire',    power: 60 },
  water_gun:   { id: 'water_gun',   name: 'Water Gun',   type: 'Water',   power: 40 },
  surf:        { id: 'surf',        name: 'Surf',        type: 'Water',   power: 90 },
  thunder_shock:{ id: 'thunder_shock',name: 'Thunder Shock',type: 'Electric',power: 40 },
  thunderbolt: { id: 'thunderbolt', name: 'Thunderbolt', type: 'Electric', power: 90 },
  thunder_wave: { id: 'thunder_wave', name: 'Thunder Wave', type: 'Electric', power: 0 },
  gust:        { id: 'gust',        name: 'Gust',        type: 'Flying',  power: 40 },
  wing_attack: { id: 'wing_attack', name: 'Wing Attack', type: 'Flying',  power: 60 },
  karate_chop: { id: 'karate_chop', name: 'Karate Chop', type: 'Fighting', power: 50 },
  low_kick:    { id: 'low_kick',    name: 'Low Kick',    type: 'Fighting', power: 50 },
  seismic_toss:{ id: 'seismic_toss',name: 'Seismic Toss',type: 'Fighting', power: 50 },
  submission:  { id: 'submission',  name: 'Submission', type: 'Fighting', power: 80 },
  rock_throw:  { id: 'rock_throw',  name: 'Rock Throw',  type: 'Rock',    power: 50 },
  rock_slide:  { id: 'rock_slide',  name: 'Rock Slide',  type: 'Rock',    power: 75 },
  magnitude:   { id: 'magnitude',   name: 'Magnitude',   type: 'Ground',  power: 50 },
  earthquake:  { id: 'earthquake',  name: 'Earthquake',  type: 'Ground',  power: 100 },
  lick:        { id: 'lick',        name: 'Lick',        type: 'Ghost',   power: 30 },
  shadow_ball: { id: 'shadow_ball', name: 'Shadow Ball', type: 'Ghost',   power: 80 },
  night_shade: { id: 'night_shade', name: 'Night Shade', type: 'Ghost',   power: 50 },
  sludge_bomb:  { id: 'sludge_bomb', name: 'Sludge Bomb', type: 'Poison',  power: 90 },
  bite:        { id: 'bite',        name: 'Bite',        type: 'Dark',    power: 60 },
  crunch:      { id: 'crunch',      name: 'Crunch',      type: 'Dark',    power: 80 },
  moonblast:   { id: 'moonblast',   name: 'Moonblast',   type: 'Fairy',   power: 95 },
  slam:        { id: 'slam',        name: 'Slam',        type: 'Normal',  power: 80 },
  hyper_beam:  { id: 'hyper_beam',  name: 'Hyper Beam',  type: 'Normal',  power: 150 }
};


function getTypeEffectiveness(attackType, defenderTypes) {
  let mult = 1;
  for (const t of defenderTypes) {
    const row = TYPE_CHART[attackType];
    const m = (row && row[t] !== undefined) ? row[t] : 1;
    mult *= m;
  }
  return mult;
}

function getPokemonById(id) {
  return POKEMON.find(function (p) { return p.id === id; }) || null;
}

function getMoveById(id) {
  return MOVES[id] || null;
}
