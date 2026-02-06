<script setup lang="ts">
import { computed } from 'vue'
import type { Player } from '../types/game'
import { useGame } from '../composables/useGame'
import { totalCards } from '../logic/resource-manager'

const props = defineProps<{ player: Player }>()
const { getPlayerVP, currentPlayer, phase } = useGame()

const PLAYER_COLORS_HEX: Record<string, string> = {
  red: '#e74c3c',
  blue: '#3498db',
  orange: '#e67e22',
  white: '#ecf0f1',
}

const vp = computed(() => getPlayerVP(props.player.id))
const cardCount = computed(() => totalCards(props.player))
const devCardCount = computed(() => props.player.devCards.length + props.player.newDevCards.length)
const isActive = computed(() => currentPlayer.value.id === props.player.id && phase.value !== 'game_over')
const color = computed(() => PLAYER_COLORS_HEX[props.player.color] ?? '#fff')
</script>

<template>
  <div class="opponent-panel" :class="{ active: isActive }">
    <div class="opponent-header">
      <span class="color-dot" :style="{ background: color }"></span>
      <span class="opponent-name">{{ player.name }}</span>
      <span class="vp-badge">{{ vp }} VP</span>
    </div>
    <div class="opponent-stats">
      <span>Cards: {{ cardCount }}</span>
      <span v-if="devCardCount > 0">Dev: {{ devCardCount }}</span>
      <span v-if="player.knightsPlayed > 0">Knights: {{ player.knightsPlayed }}</span>
      <span v-if="player.hasLongestRoad" class="bonus">Longest Road</span>
      <span v-if="player.hasLargestArmy" class="bonus">Largest Army</span>
    </div>
  </div>
</template>

<style scoped>
.opponent-panel {
  background: rgba(0, 0, 0, 0.25);
  border-radius: 8px;
  padding: 8px 12px;
  border: 2px solid transparent;
  transition: border-color 0.2s;
}

.opponent-panel.active {
  border-color: rgba(255, 255, 255, 0.5);
}

.opponent-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.color-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}

.opponent-name {
  font-weight: 600;
  font-size: 13px;
  flex: 1;
}

.vp-badge {
  background: rgba(255, 255, 255, 0.15);
  padding: 1px 8px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
}

.opponent-stats {
  display: flex;
  gap: 10px;
  font-size: 11px;
  opacity: 0.7;
}

.bonus {
  color: #f1c40f;
  opacity: 1;
  font-weight: 600;
}
</style>
