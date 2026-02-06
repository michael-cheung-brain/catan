<script setup lang="ts">
import { useGame } from '../composables/useGame'

const { lastRoll } = useGame()
</script>

<template>
  <div class="dice-display" v-if="lastRoll">
    <div class="die">{{ lastRoll.die1 }}</div>
    <div class="die">{{ lastRoll.die2 }}</div>
    <div class="total">= {{ lastRoll.total }}</div>
  </div>
  <div class="dice-display" v-else>
    <div class="die empty">?</div>
    <div class="die empty">?</div>
  </div>
</template>

<style scoped>
.dice-display {
  display: flex;
  align-items: center;
  gap: 8px;
}

.die {
  width: 40px;
  height: 40px;
  background: #f5ecd0;
  color: #2c2c2c;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  border: 2px solid #c9b97a;
}

.die.empty {
  opacity: 0.5;
}

.total {
  font-size: 16px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
}
</style>
