<script setup lang="ts">
import { computed } from 'vue'
import { useGame } from '../composables/useGame'

const { phase, isHumanTurn, stealablePlayers, players, dispatchAction } = useGame()

const PLAYER_COLORS_HEX: Record<string, string> = {
  red: '#e74c3c',
  blue: '#3498db',
  orange: '#e67e22',
  white: '#ecf0f1',
}

const show = computed(() => phase.value === 'robber_steal' && isHumanTurn.value)

const targets = computed(() =>
  stealablePlayers.value.map(id => players.value[id]!)
)

function steal(playerId: number) {
  dispatchAction({ type: 'steal_resource', targetPlayerId: playerId })
}
</script>

<template>
  <div v-if="show" class="dialog-overlay">
    <div class="dialog">
      <h3>Steal a Resource</h3>
      <p class="subtitle">Choose a player to steal from:</p>

      <div class="targets">
        <button
          v-for="target in targets"
          :key="target.id"
          class="target-btn"
          @click="steal(target.id)"
        >
          <span class="color-dot" :style="{ background: PLAYER_COLORS_HEX[target.color] }"></span>
          {{ target.name }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.dialog {
  background: #1a2a3a;
  border-radius: 12px;
  padding: 24px;
  min-width: 280px;
  border: 2px solid rgba(255, 255, 255, 0.15);
}

h3 { margin-bottom: 4px; font-size: 18px; }
.subtitle { font-size: 13px; opacity: 0.7; margin-bottom: 16px; }

.targets {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.target-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border-radius: 8px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: background 0.15s;
}

.target-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}
</style>
