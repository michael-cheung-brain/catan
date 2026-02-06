<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGame } from '../composables/useGame'

const {
  phase, isHumanTurn, canBuild, canPlayCards,
  dispatchAction, humanMustDiscard,
} = useGame()

const emit = defineEmits<{
  (e: 'open-trade'): void
  (e: 'open-dev-card'): void
  (e: 'open-discard'): void
}>()

const showBuildMode = ref(false)

function rollDice() {
  dispatchAction({ type: 'roll_dice' })
}

function endTurn() {
  showBuildMode.value = false
  dispatchAction({ type: 'end_turn' })
}

function buyDevCard() {
  dispatchAction({ type: 'buy_dev_card' })
}

const hasPlayableDevCards = computed(() => {
  return canPlayCards.value.knight || canPlayCards.value.road_building ||
    canPlayCards.value.year_of_plenty || canPlayCards.value.monopoly
})

const phaseText = computed(() => {
  switch (phase.value) {
    case 'setup_settlement': return 'Place a settlement on a vertex'
    case 'setup_road': return 'Place a road on an edge adjacent to your settlement'
    case 'roll_dice': return isHumanTurn.value ? 'Roll the dice to begin your turn' : 'Waiting for opponent...'
    case 'robber_discard': return humanMustDiscard.value > 0 ? `Discard ${humanMustDiscard.value} cards` : 'Waiting for opponents to discard...'
    case 'robber_move': return isHumanTurn.value ? 'Move the robber to a new hex' : 'Opponent is moving the robber...'
    case 'robber_steal': return isHumanTurn.value ? 'Choose a player to steal from' : 'Opponent is stealing...'
    case 'main': return isHumanTurn.value ? 'Build, trade, or end your turn' : 'Waiting for opponent...'
    case 'road_building_1': return 'Place your first free road'
    case 'road_building_2': return 'Place your second free road'
    case 'game_over': return 'Game Over!'
    default: return ''
  }
})
</script>

<template>
  <div class="action-bar">
    <div class="phase-text">{{ phaseText }}</div>

    <div class="actions" v-if="isHumanTurn">
      <!-- Roll dice phase -->
      <template v-if="phase === 'roll_dice'">
        <button class="btn btn-primary" @click="rollDice">Roll Dice</button>
        <button
          v-if="hasPlayableDevCards"
          class="btn btn-secondary"
          @click="$emit('open-dev-card')"
        >Play Dev Card</button>
      </template>

      <!-- Discard phase -->
      <template v-if="phase === 'robber_discard' && humanMustDiscard > 0">
        <button class="btn btn-primary" @click="$emit('open-discard')">Discard Cards</button>
      </template>

      <!-- Main phase -->
      <template v-if="phase === 'main'">
        <button class="btn btn-primary" @click="endTurn">End Turn</button>
        <button class="btn btn-secondary" :disabled="!canBuild.dev_card" @click="buyDevCard">
          Buy Dev Card
        </button>
        <button
          v-if="hasPlayableDevCards"
          class="btn btn-secondary"
          @click="$emit('open-dev-card')"
        >Play Dev Card</button>
        <button class="btn btn-secondary" @click="$emit('open-trade')">Trade</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.action-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 10px;
}

.phase-text {
  font-size: 14px;
  opacity: 0.9;
  flex: 1;
}

.actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.btn {
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.15s;
}

.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-primary {
  background: #e67e22;
  color: #fff;
  border-color: #d35400;
}

.btn-primary:hover:not(:disabled) {
  background: #d35400;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border-color: rgba(255, 255, 255, 0.3);
}

.btn-secondary:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
}
</style>
