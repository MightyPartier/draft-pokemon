/**
 * Main: init, view switching, draft UI, battle UI, event wiring.
 */

(function () {
  const draftView = document.getElementById('draft-view');
  const battleView = document.getElementById('battle-view');
  const draftPoolEl = document.getElementById('draft-pool');
  const playerTeamEl = document.getElementById('player-team');
  const aiTeamEl = document.getElementById('ai-team');
  const draftInstruction = document.getElementById('draft-instruction');
  const btnStartBattle = document.getElementById('btn-start-battle');
  const movesContainer = document.getElementById('moves-container');
  const btnSwitch = document.getElementById('btn-switch');
  const switchModal = document.getElementById('switch-modal');
  const switchList = document.getElementById('switch-list');
  const btnCancelSwitch = document.getElementById('btn-cancel-switch');
  const battleMessage = document.getElementById('battle-message');
  const gameOverPanel = document.getElementById('game-over-panel');
  const gameOverText = document.getElementById('game-over-text');
  const btnDraftAgain = document.getElementById('btn-draft-again');
  const playerHpBar = document.getElementById('player-hp-bar');
  const opponentHpBar = document.getElementById('opponent-hp-bar');
  const playerHpText = document.getElementById('player-hp-text');
  const opponentHpText = document.getElementById('opponent-hp-text');
  const playerPokemonName = document.querySelector('#player-pokemon .pokemon-name');
  const opponentPokemonName = document.querySelector('#opponent-pokemon .pokemon-name');
  const playerSpriteEl = document.getElementById('player-sprite');
  const opponentSpriteEl = document.getElementById('opponent-sprite');

  function showView(draft) {
    if (draft) {
      draftView.classList.remove('hidden');
      battleView.classList.add('hidden');
    } else {
      draftView.classList.add('hidden');
      battleView.classList.remove('hidden');
    }
  }

  function renderTeamSlots(teamIds, el) {
    el.innerHTML = '';
    teamIds.forEach(function (id) {
      const p = getPokemonById(id);
      if (!p) return;
      const div = document.createElement('div');
      div.className = 'team-slot';
      const spriteUrl = getSpriteUrl(id, false);
      const imgHtml = spriteUrl ? '<img class="team-slot-sprite" src="' + escapeHtml(spriteUrl) + '" alt="">' : '';
      div.innerHTML = imgHtml + '<div><span class="name">' + escapeHtml(p.name) + '</span><br><span class="types">' + escapeHtml(p.types.join(' / ')) + '</span></div>';
      el.appendChild(div);
    });
  }

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function renderDraftPool() {
    const state = getDraftState();
    draftPoolEl.innerHTML = '';
    state.draftPool.forEach(function (id) {
      const p = getPokemonById(id);
      if (!p) return;
      const card = document.createElement('div');
      card.className = 'draft-card';
      card.dataset.id = id;
      const spriteUrl = getSpriteUrl(id, false);
      const imgHtml = spriteUrl ? '<img class="draft-card-sprite" src="' + escapeHtml(spriteUrl) + '" alt="">' : '';
      card.innerHTML = imgHtml + '<div class="name">' + escapeHtml(p.name) + '</div><div class="types">' + escapeHtml(p.types.join(' / ')) + '</div>';
      if (state.currentPick !== 'player' || state.playerTeam.length >= TEAM_SIZE) {
        card.classList.add('disabled');
      } else {
        card.addEventListener('click', function () {
          if (pickPokemon(id)) {
            renderDraft();
            if (getDraftState().currentPick === 'ai' && getDraftState().aiTeam.length < TEAM_SIZE) {
              setTimeout(function () {
                pickPokemonAI();
                renderDraft();
              }, 400);
            }
          }
        });
      }
      draftPoolEl.appendChild(card);
    });
  }

  function renderDraft() {
    const state = getDraftState();
    renderTeamSlots(state.playerTeam, playerTeamEl);
    renderTeamSlots(state.aiTeam, aiTeamEl);
    renderDraftPool();

    if (state.currentPick === 'ai' && state.aiTeam.length < TEAM_SIZE && state.draftPool.length > 0) {
      draftInstruction.textContent = 'Opponent is picking...';
    } else if (state.currentPick === 'player') {
      draftInstruction.textContent = 'Your turn — pick a Pokémon from the pool.';
    } else {
      draftInstruction.textContent = 'Draft complete. Start the battle when ready.';
    }

    if (state.isComplete) {
      btnStartBattle.classList.remove('hidden');
    } else {
      btnStartBattle.classList.add('hidden');
    }
  }

  function hpBarClass(percent) {
    if (percent <= 0.2) return 'critical';
    if (percent <= 0.5) return 'low';
    return '';
  }

  function renderBattle() {
    const playerP = getActivePlayer();
    const aiP = getActiveAI();
    const phase = getTurnPhase();

    if (playerP) {
      playerPokemonName.textContent = playerP.name;
      const pct = playerP.maxHp ? (playerP.currentHp / playerP.maxHp) * 100 : 0;
      playerHpBar.style.width = pct + '%';
      playerHpBar.className = 'hp-bar ' + hpBarClass(pct / 100);
      playerHpText.textContent = playerP.currentHp + ' / ' + playerP.maxHp;
      var playerSpriteSrc = getSpriteUrl(playerP.id, true);
      playerSpriteEl.src = playerSpriteSrc;
      playerSpriteEl.style.display = playerSpriteSrc ? '' : 'none';
    }
    if (aiP) {
      opponentPokemonName.textContent = aiP.name;
      const pct = aiP.maxHp ? (aiP.currentHp / aiP.maxHp) * 100 : 0;
      opponentHpBar.style.width = pct + '%';
      opponentHpBar.className = 'hp-bar ' + hpBarClass(pct / 100);
      opponentHpText.textContent = aiP.currentHp + ' / ' + aiP.maxHp;
      var opponentSpriteSrc = getSpriteUrl(aiP.id, false);
      opponentSpriteEl.src = opponentSpriteSrc;
      opponentSpriteEl.style.display = opponentSpriteSrc ? '' : 'none';
    }

    battleMessage.textContent = getBattleMessage();

    movesContainer.innerHTML = '';
    if (playerP && phase === 'choose-move') {
      playerP.moveIds.forEach(function (moveId) {
        const move = getMoveById(moveId);
        if (!move) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'move-btn';
        btn.innerHTML = '<span class="move-name">' + escapeHtml(move.name) + '</span><br><span class="move-type">' + escapeHtml(move.type) + (move.power ? ' · ' + move.power : '') + '</span>';
        btn.addEventListener('click', function () {
          setPlayerMove(moveId);
          renderBattle();
          if (getTurnPhase() === 'fainted' && isFainted(getActivePlayer())) {
            showSwitchModal();
          } else if (getTurnPhase() === 'game-over') {
            showGameOver();
          }
        });
        movesContainer.appendChild(btn);
      });
    }

    if (phase === 'fainted' && playerP && isFainted(playerP)) {
      showSwitchModal(true);
    }

    if (phase === 'game-over') {
      showGameOver();
    }

    gameOverPanel.classList.add('hidden');
  }

  function showSwitchModal(fromFainted) {
    var isFromFainted = (fromFainted === true);
    const party = getPlayerParty();
    switchList.innerHTML = '';
    party.forEach(function (p, idx) {
      if (isFainted(p)) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'switch-option';
      var switchSpriteUrl = getSpriteUrl(p.id, true);
      var switchSpriteHtml = switchSpriteUrl ? '<img class="switch-option-sprite" src="' + escapeHtml(switchSpriteUrl) + '" alt="">' : '';
      btn.innerHTML = switchSpriteHtml + '<span>' + escapeHtml(p.name) + ' (' + p.currentHp + '/' + p.maxHp + ')</span>';
      if (idx === getPlayerActiveIndex()) {
        btn.disabled = true;
      }
      btn.addEventListener('click', function () {
        switchPlayerActive(idx, isFromFainted);
        switchModal.classList.add('hidden');
        resolveTurnAfterSwitch();
        renderBattle();
        if (getTurnPhase() === 'fainted' && isFainted(getActivePlayer())) {
          showSwitchModal(true);
        } else if (getTurnPhase() === 'game-over') {
          showGameOver();
        }
      });
      switchList.appendChild(btn);
    });
    switchModal.classList.remove('hidden');
  }

  function showGameOver() {
    const result = getGameResult();
    gameOverPanel.classList.remove('hidden');
    if (result === 'win') {
      gameOverText.textContent = 'You win!';
      gameOverText.className = 'win';
    } else {
      gameOverText.textContent = 'You lose!';
      gameOverText.className = 'lose';
    }
  }

  btnStartBattle.addEventListener('click', function () {
    const teams = getTeamsForBattle();
    initBattle(teams.playerTeam, teams.aiTeam);
    showView(false);
    renderBattle();
  });

  btnSwitch.addEventListener('click', function () {
    if (getTurnPhase() !== 'choose-move') return;
    showSwitchModal(false);
  });

  btnCancelSwitch.addEventListener('click', function () {
    switchModal.classList.add('hidden');
  });

  btnDraftAgain.addEventListener('click', function () {
    startDraft();
    showView(true);
    renderDraft();
  });

  startDraft();
  renderDraft();
  showView(true);
})();
