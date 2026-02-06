<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ResourceType } from '../types/board'
import { useGame } from '../composables/useGame'
import { RESOURCE_TYPES } from '../constants/game-constants'
import { RESOURCE_COLORS } from '../constants/board-data'
import { canBankTrade } from '../logic/trading'

const { humanPlayer, bankTradeRatios, dispatchAction, state } = useGame()

const emit = defineEmits<{ (e: 'close'): void }>()

const giveResource = ref<ResourceType | null>(null)
const receiveResource = ref<ResourceType | null>(null)

const RESOURCE_LABELS: Record<string, string> = {
  brick: 'Brick', lumber: 'Lumber', ore: 'Ore', grain: 'Grain', wool: 'Wool',
}

const canTrade = computed(() => {
  if (!giveResource.value || !receiveResource.value) return false
  if (giveResource.value === receiveResource.value) return false
  return canBankTrade(state.value, 0, giveResource.value, receiveResource.value)
})

const tradeRatio = computed(() => {
  if (!giveResource.value) return 4
  return bankTradeRatios.value[giveResource.value]
})

function executeTrade() {
  if (!giveResource.value || !receiveResource.value || !canTrade.value) return
  dispatchAction({ type: 'bank_trade', give: giveResource.value, receive: receiveResource.value })
  giveResource.value = null
  receiveResource.value = null
}
</script>

<template>
  <div class="dialog-overlay" @click.self="$emit('close')">
    <div class="dialog">
      <h3>Bank Trade</h3>
      <p class="subtitle">Trade with the bank at port rates</p>

      <div class="trade-section">
        <div class="trade-label">Give ({{ tradeRatio }}:1)</div>
        <div class="resource-buttons">
          <button
            v-for="r in RESOURCE_TYPES"
            :key="'give-' + r"
            class="resource-btn"
            :class="{ selected: giveResource === r }"
            :style="{ borderColor: RESOURCE_COLORS[r] }"
            :disabled="humanPlayer.resources[r] < bankTradeRatios[r]"
            @click="giveResource = giveResource === r ? null : r"
          >
            <span :style="{ color: RESOURCE_COLORS[r] }">{{ RESOURCE_LABELS[r] }}</span>
            <span class="count">{{ humanPlayer.resources[r] }}</span>
            <span class="ratio">{{ bankTradeRatios[r] }}:1</span>
          </button>
        </div>
      </div>

      <div class="trade-section">
        <div class="trade-label">Receive</div>
        <div class="resource-buttons">
          <button
            v-for="r in RESOURCE_TYPES"
            :key="'recv-' + r"
            class="resource-btn"
            :class="{ selected: receiveResource === r }"
            :style="{ borderColor: RESOURCE_COLORS[r] }"
            :disabled="r === giveResource || state.bank[r] === 0"
            @click="receiveResource = receiveResource === r ? null : r"
          >
            <span :style="{ color: RESOURCE_COLORS[r] }">{{ RESOURCE_LABELS[r] }}</span>
          </button>
        </div>
      </div>

      <div class="dialog-actions">
        <button class="btn-confirm" :disabled="!canTrade" @click="executeTrade">
          Trade
        </button>
        <button class="btn-cancel" @click="$emit('close')">Close</button>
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
  min-width: 360px;
  border: 2px solid rgba(255, 255, 255, 0.15);
}

h3 { margin-bottom: 4px; font-size: 18px; }
.subtitle { font-size: 13px; opacity: 0.7; margin-bottom: 16px; }

.trade-section {
  margin-bottom: 16px;
}

.trade-label {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 6px;
  opacity: 0.8;
}

.resource-buttons {
  display: flex;
  gap: 6px;
}

.resource-btn {
  flex: 1;
  padding: 6px 4px;
  border-radius: 6px;
  border: 2px solid;
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  font-size: 11px;
  transition: all 0.15s;
}

.resource-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.resource-btn.selected {
  background: rgba(255, 255, 255, 0.2);
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.3);
}

.count { font-weight: 700; font-size: 14px; }
.ratio { opacity: 0.6; font-size: 10px; }

.dialog-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.btn-confirm {
  flex: 1;
  padding: 8px;
  border-radius: 6px;
  border: none;
  background: #e67e22;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}

.btn-confirm:disabled { opacity: 0.4; cursor: not-allowed; }

.btn-cancel {
  padding: 8px 16px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: transparent;
  color: #fff;
  cursor: pointer;
}
</style>
