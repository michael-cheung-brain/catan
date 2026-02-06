<script setup lang="ts">
import { ref, onMounted } from 'vue'
import CatanBoard from './CatanBoard.vue'
import DiceDisplay from './DiceDisplay.vue'
import PlayerPanel from './PlayerPanel.vue'
import OpponentPanel from './OpponentPanel.vue'
import ActionBar from './ActionBar.vue'
import SetupBanner from './SetupBanner.vue'
import GameLog from './GameLog.vue'
import DiscardDialog from './DiscardDialog.vue'
import StealDialog from './StealDialog.vue'
import TradeDialog from './TradeDialog.vue'
import DevCardDialog from './DevCardDialog.vue'
import VictoryScreen from './VictoryScreen.vue'
import { useGame } from '../composables/useGame'

const { players, newGame, startGame } = useGame()

const showTrade = ref(false)
const showDevCard = ref(false)

onMounted(() => {
  startGame()
})

function handleNewGame() {
  showTrade.value = false
  showDevCard.value = false
  newGame()
}
</script>

<template>
  <div class="game-layout">
    <header class="game-header">
      <h1 class="game-title">Settlers of Catan</h1>
      <button class="new-game-btn" @click="handleNewGame">New Game</button>
    </header>

    <div class="game-content">
      <div class="left-panel">
        <div class="opponents">
          <OpponentPanel
            v-for="i in [1, 2, 3]"
            :key="i"
            :player="players[i]!"
          />
        </div>
        <DiceDisplay />
        <SetupBanner />
      </div>

      <div class="board-area">
        <CatanBoard />
      </div>
    </div>

    <div class="bottom-panel">
      <PlayerPanel />
      <ActionBar
        @open-trade="showTrade = true"
        @open-dev-card="showDevCard = true"
        @open-discard="() => {}"
      />
      <GameLog />
    </div>

    <!-- Dialogs -->
    <DiscardDialog @close="() => {}" />
    <StealDialog />
    <TradeDialog v-if="showTrade" @close="showTrade = false" />
    <DevCardDialog v-if="showDevCard" @close="showDevCard = false" />
    <VictoryScreen />
  </div>
</template>

<style scoped>
.game-layout {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  gap: 12px;
}

.game-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0 8px;
}

.game-title {
  color: #f5ecd0;
  font-size: 24px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  font-family: Georgia, 'Times New Roman', serif;
}

.new-game-btn {
  padding: 6px 16px;
  font-size: 13px;
  font-weight: 600;
  border: 2px solid #c9b97a;
  border-radius: 6px;
  background: #f5ecd0;
  color: #5a4a3a;
  cursor: pointer;
  transition: background 0.15s;
}

.new-game-btn:hover {
  background: #e8d9b8;
}

.game-content {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  width: 100%;
}

.left-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 200px;
  flex-shrink: 0;
}

.opponents {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.board-area {
  flex: 1;
  display: flex;
  justify-content: center;
}

.bottom-panel {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
