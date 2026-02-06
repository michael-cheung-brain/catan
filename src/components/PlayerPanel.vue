<script setup lang="ts">
import { computed } from 'vue'
import { useGame } from '../composables/useGame'
import { RESOURCE_TYPES } from '../constants/game-constants'
import { RESOURCE_COLORS } from '../constants/board-data'

const { humanPlayer, getPlayerVP } = useGame()

const RESOURCE_LABELS: Record<string, string> = {
  brick: 'Brick',
  lumber: 'Lumber',
  ore: 'Ore',
  grain: 'Grain',
  wool: 'Wool',
}

const RESOURCE_EMOJI: Record<string, string> = {
  brick: 'B',
  lumber: 'L',
  ore: 'O',
  grain: 'G',
  wool: 'W',
}

const vp = computed(() => getPlayerVP(0))

const playableDevCards = computed(() => {
  const cards = humanPlayer.value.devCards
  const counts: Record<string, number> = {}
  for (const c of cards) {
    counts[c] = (counts[c] ?? 0) + 1
  }
  return counts
})

const newDevCards = computed(() => {
  const cards = humanPlayer.value.newDevCards
  const counts: Record<string, number> = {}
  for (const c of cards) {
    counts[c] = (counts[c] ?? 0) + 1
  }
  return counts
})
</script>

<template>
  <div class="player-panel">
    <div class="panel-header">
      <div class="player-name">
        <span class="color-dot" style="background: #e74c3c"></span>
        {{ humanPlayer.name }}
      </div>
      <div class="vp-badge">{{ vp }} VP</div>
    </div>

    <div class="resources">
      <div
        v-for="r in RESOURCE_TYPES"
        :key="r"
        class="resource-card"
        :style="{ borderColor: RESOURCE_COLORS[r] }"
      >
        <span class="resource-letter" :style="{ color: RESOURCE_COLORS[r] }">{{ RESOURCE_EMOJI[r] }}</span>
        <span class="resource-count">{{ humanPlayer.resources[r] }}</span>
        <span class="resource-name">{{ RESOURCE_LABELS[r] }}</span>
      </div>
    </div>

    <div class="dev-cards" v-if="Object.keys(playableDevCards).length > 0">
      <span class="section-label">Dev Cards:</span>
      <span v-for="(count, card) in playableDevCards" :key="card" class="dev-card-badge">
        {{ card }}{{ count > 1 ? ` x${count}` : '' }}
      </span>
    </div>
    <div class="dev-cards" v-if="Object.keys(newDevCards).length > 0">
      <span class="section-label">New (next turn):</span>
      <span v-for="(count, card) in newDevCards" :key="card" class="dev-card-badge new">
        {{ card }}{{ count > 1 ? ` x${count}` : '' }}
      </span>
    </div>

    <div class="piece-supply">
      <span>Settlements: {{ humanPlayer.settlementSupply }}</span>
      <span>Cities: {{ humanPlayer.citySupply }}</span>
      <span>Roads: {{ humanPlayer.roadSupply }}</span>
      <span v-if="humanPlayer.knightsPlayed > 0">Knights: {{ humanPlayer.knightsPlayed }}</span>
    </div>
  </div>
</template>

<style scoped>
.player-panel {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 10px;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.player-name {
  font-weight: 700;
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.vp-badge {
  background: #e67e22;
  color: #fff;
  padding: 2px 10px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 14px;
}

.resources {
  display: flex;
  gap: 6px;
}

.resource-card {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid;
  border-radius: 6px;
  padding: 4px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 48px;
}

.resource-letter {
  font-weight: 700;
  font-size: 14px;
}

.resource-count {
  font-size: 18px;
  font-weight: 700;
}

.resource-name {
  font-size: 9px;
  opacity: 0.7;
  text-transform: uppercase;
}

.dev-cards {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.section-label {
  font-size: 12px;
  opacity: 0.7;
}

.dev-card-badge {
  background: rgba(255, 215, 0, 0.2);
  border: 1px solid rgba(255, 215, 0, 0.5);
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 11px;
  text-transform: capitalize;
}

.dev-card-badge.new {
  opacity: 0.5;
}

.piece-supply {
  display: flex;
  gap: 12px;
  font-size: 11px;
  opacity: 0.7;
}
</style>
