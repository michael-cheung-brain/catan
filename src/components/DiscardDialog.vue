<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ResourceType } from '../types/board'
import { useGame } from '../composables/useGame'
import { RESOURCE_TYPES } from '../constants/game-constants'
import { RESOURCE_COLORS } from '../constants/board-data'

const { humanPlayer, humanMustDiscard, dispatchAction, phase } = useGame()

const emit = defineEmits<{ (e: 'close'): void }>()

const discards = ref<Record<ResourceType, number>>({
  brick: 0, lumber: 0, ore: 0, grain: 0, wool: 0,
})

const totalDiscarded = computed(() => {
  let sum = 0
  for (const r of RESOURCE_TYPES) sum += discards.value[r]
  return sum
})

const remaining = computed(() => humanMustDiscard.value - totalDiscarded.value)

const RESOURCE_LABELS: Record<string, string> = {
  brick: 'Brick', lumber: 'Lumber', ore: 'Ore', grain: 'Grain', wool: 'Wool',
}

function increment(r: ResourceType) {
  if (totalDiscarded.value >= humanMustDiscard.value) return
  if (discards.value[r] >= humanPlayer.value.resources[r]) return
  discards.value[r]++
}

function decrement(r: ResourceType) {
  if (discards.value[r] <= 0) return
  discards.value[r]--
}

function confirm() {
  if (remaining.value !== 0) return
  dispatchAction({ type: 'discard_resources', resources: { ...discards.value } })
  emit('close')
}

const show = computed(() => phase.value === 'robber_discard' && humanMustDiscard.value > 0)
</script>

<template>
  <div v-if="show" class="dialog-overlay" @click.self="() => {}">
    <div class="dialog">
      <h3>Discard Cards</h3>
      <p class="subtitle">You must discard {{ humanMustDiscard }} cards ({{ remaining }} remaining)</p>

      <div class="resource-row" v-for="r in RESOURCE_TYPES" :key="r">
        <span class="resource-label" :style="{ color: RESOURCE_COLORS[r] }">
          {{ RESOURCE_LABELS[r] }} ({{ humanPlayer.resources[r] }})
        </span>
        <div class="counter">
          <button @click="decrement(r)" :disabled="discards[r] <= 0">-</button>
          <span>{{ discards[r] }}</span>
          <button @click="increment(r)" :disabled="discards[r] >= humanPlayer.resources[r] || remaining <= 0">+</button>
        </div>
      </div>

      <button class="btn-confirm" :disabled="remaining !== 0" @click="confirm">
        Confirm Discard
      </button>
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
  min-width: 300px;
  border: 2px solid rgba(255, 255, 255, 0.15);
}

h3 {
  margin-bottom: 4px;
  font-size: 18px;
}

.subtitle {
  font-size: 13px;
  opacity: 0.7;
  margin-bottom: 16px;
}

.resource-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
}

.resource-label {
  font-weight: 600;
  font-size: 14px;
}

.counter {
  display: flex;
  align-items: center;
  gap: 8px;
}

.counter button {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.counter button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.counter span {
  min-width: 20px;
  text-align: center;
  font-weight: 700;
}

.btn-confirm {
  width: 100%;
  padding: 8px;
  margin-top: 16px;
  border-radius: 6px;
  border: none;
  background: #e67e22;
  color: #fff;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
}

.btn-confirm:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
