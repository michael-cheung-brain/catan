<script setup lang="ts">
import { computed } from 'vue'
import { useGame } from '../composables/useGame'

const { winner, players, getPlayerVP, newGame } = useGame()

const PLAYER_COLORS_HEX: Record<string, string> = {
  red: '#e74c3c',
  blue: '#3498db',
  orange: '#e67e22',
  white: '#ecf0f1',
}

const isWin = computed(() => winner.value?.isHuman ?? false)

const allScores = computed(() =>
  [...players.value]
    .map(p => ({ ...p, vp: getPlayerVP(p.id) }))
    .sort((a, b) => b.vp - a.vp)
)
</script>

<template>
  <div v-if="winner" class="dialog-overlay">
    <div class="dialog">
      <h2 :class="{ win: isWin, lose: !isWin }">
        {{ isWin ? 'Victory!' : 'Defeat' }}
      </h2>
      <p class="winner-text">
        <span class="color-dot" :style="{ background: PLAYER_COLORS_HEX[winner.color] }"></span>
        {{ winner.name }} wins!
      </p>

      <div class="scores">
        <div
          v-for="p in allScores"
          :key="p.id"
          class="score-row"
          :class="{ 'is-winner': p.id === winner?.id }"
        >
          <span class="color-dot" :style="{ background: PLAYER_COLORS_HEX[p.color] }"></span>
          <span class="score-name">{{ p.name }}</span>
          <span class="score-vp">{{ p.vp }} VP</span>
        </div>
      </div>

      <button class="btn-play-again" @click="newGame">Play Again</button>
    </div>
  </div>
</template>

<style scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.dialog {
  background: #1a2a3a;
  border-radius: 16px;
  padding: 32px;
  min-width: 320px;
  text-align: center;
  border: 2px solid rgba(255, 255, 255, 0.15);
}

h2 {
  font-size: 32px;
  margin-bottom: 8px;
}

h2.win { color: #f1c40f; }
h2.lose { color: #e74c3c; }

.winner-text {
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 24px;
}

.color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.scores {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 24px;
}

.score-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.05);
}

.score-row.is-winner {
  background: rgba(241, 196, 15, 0.15);
  border: 1px solid rgba(241, 196, 15, 0.3);
}

.score-name { flex: 1; text-align: left; font-weight: 600; }
.score-vp { font-weight: 700; }

.btn-play-again {
  padding: 10px 32px;
  border-radius: 8px;
  border: none;
  background: #e67e22;
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-play-again:hover {
  background: #d35400;
}
</style>
