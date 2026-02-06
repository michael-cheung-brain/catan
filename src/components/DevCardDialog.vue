<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ResourceType } from '../types/board'
import type { DevelopmentCard } from '../types/game'
import { useGame } from '../composables/useGame'
import { RESOURCE_TYPES } from '../constants/game-constants'
import { RESOURCE_COLORS } from '../constants/board-data'

const { humanPlayer, canPlayCards, dispatchAction } = useGame()
const emit = defineEmits<{ (e: 'close'): void }>()

const subDialog = ref<'none' | 'year_of_plenty' | 'monopoly'>('none')
const yopPicks = ref<ResourceType[]>([])
const monopolyPick = ref<ResourceType | null>(null)

const RESOURCE_LABELS: Record<string, string> = {
  brick: 'Brick', lumber: 'Lumber', ore: 'Ore', grain: 'Grain', wool: 'Wool',
}

const CARD_NAMES: Record<string, string> = {
  knight: 'Knight',
  road_building: 'Road Building',
  year_of_plenty: 'Year of Plenty',
  monopoly: 'Monopoly',
  victory_point: 'Victory Point',
}

const CARD_DESCRIPTIONS: Record<string, string> = {
  knight: 'Move the robber and steal from an opponent',
  road_building: 'Build 2 roads for free',
  year_of_plenty: 'Take any 2 resources from the bank',
  monopoly: 'Name a resource; all opponents give you theirs',
  victory_point: 'Worth 1 VP (always active)',
}

const playableCards = computed(() => {
  const cards: Array<{ type: DevelopmentCard; canPlay: boolean }> = []
  const seen = new Set<DevelopmentCard>()
  for (const card of humanPlayer.value.devCards) {
    if (seen.has(card)) continue
    seen.add(card)
    const playable = card === 'knight' ? canPlayCards.value.knight
      : card === 'road_building' ? canPlayCards.value.road_building
      : card === 'year_of_plenty' ? canPlayCards.value.year_of_plenty
      : card === 'monopoly' ? canPlayCards.value.monopoly
      : false
    cards.push({ type: card, canPlay: playable })
  }
  return cards
})

function playCard(card: DevelopmentCard) {
  if (card === 'year_of_plenty') {
    subDialog.value = 'year_of_plenty'
    yopPicks.value = []
    return
  }
  if (card === 'monopoly') {
    subDialog.value = 'monopoly'
    monopolyPick.value = null
    return
  }
  if (card === 'knight') {
    dispatchAction({ type: 'play_knight' })
    emit('close')
    return
  }
  if (card === 'road_building') {
    dispatchAction({ type: 'play_road_building' })
    emit('close')
    return
  }
}

function pickYoP(r: ResourceType) {
  if (yopPicks.value.length < 2) {
    yopPicks.value.push(r)
  }
  if (yopPicks.value.length === 2) {
    dispatchAction({
      type: 'play_year_of_plenty',
      resources: [yopPicks.value[0]!, yopPicks.value[1]!],
    })
    subDialog.value = 'none'
    emit('close')
  }
}

function pickMonopoly(r: ResourceType) {
  dispatchAction({ type: 'play_monopoly', resource: r })
  subDialog.value = 'none'
  emit('close')
}
</script>

<template>
  <div class="dialog-overlay" @click.self="$emit('close')">
    <div class="dialog" v-if="subDialog === 'none'">
      <h3>Development Cards</h3>
      <p class="subtitle">Choose a card to play</p>

      <div class="card-list">
        <button
          v-for="card in playableCards"
          :key="card.type"
          class="card-btn"
          :disabled="!card.canPlay"
          @click="playCard(card.type)"
        >
          <span class="card-name">{{ CARD_NAMES[card.type] }}</span>
          <span class="card-desc">{{ CARD_DESCRIPTIONS[card.type] }}</span>
        </button>
      </div>

      <button class="btn-cancel" @click="$emit('close')">Cancel</button>
    </div>

    <!-- Year of Plenty sub-dialog -->
    <div class="dialog" v-if="subDialog === 'year_of_plenty'">
      <h3>Year of Plenty</h3>
      <p class="subtitle">Pick {{ 2 - yopPicks.length }} resource(s)</p>
      <div class="resource-buttons">
        <button
          v-for="r in RESOURCE_TYPES"
          :key="r"
          class="resource-btn"
          :style="{ borderColor: RESOURCE_COLORS[r] }"
          @click="pickYoP(r)"
        >
          <span :style="{ color: RESOURCE_COLORS[r] }">{{ RESOURCE_LABELS[r] }}</span>
        </button>
      </div>
    </div>

    <!-- Monopoly sub-dialog -->
    <div class="dialog" v-if="subDialog === 'monopoly'">
      <h3>Monopoly</h3>
      <p class="subtitle">Choose a resource to monopolize</p>
      <div class="resource-buttons">
        <button
          v-for="r in RESOURCE_TYPES"
          :key="r"
          class="resource-btn"
          :style="{ borderColor: RESOURCE_COLORS[r] }"
          @click="pickMonopoly(r)"
        >
          <span :style="{ color: RESOURCE_COLORS[r] }">{{ RESOURCE_LABELS[r] }}</span>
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
  min-width: 320px;
  border: 2px solid rgba(255, 255, 255, 0.15);
}

h3 { margin-bottom: 4px; font-size: 18px; }
.subtitle { font-size: 13px; opacity: 0.7; margin-bottom: 16px; }

.card-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.card-btn {
  display: flex;
  flex-direction: column;
  padding: 10px 14px;
  border-radius: 8px;
  border: 2px solid rgba(255, 215, 0, 0.3);
  background: rgba(255, 215, 0, 0.05);
  color: #fff;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s;
}

.card-btn:hover:not(:disabled) {
  background: rgba(255, 215, 0, 0.15);
}

.card-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.card-name { font-weight: 700; font-size: 14px; }
.card-desc { font-size: 12px; opacity: 0.7; }

.resource-buttons {
  display: flex;
  gap: 6px;
  margin-bottom: 16px;
}

.resource-btn {
  flex: 1;
  padding: 10px 8px;
  border-radius: 6px;
  border: 2px solid;
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}

.resource-btn:hover { background: rgba(255, 255, 255, 0.15); }

.btn-cancel {
  width: 100%;
  padding: 8px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: transparent;
  color: #fff;
  cursor: pointer;
}
</style>
