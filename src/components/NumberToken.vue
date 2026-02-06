<script setup lang="ts">
import { PROBABILITY_DOTS } from '../constants/board-data'

const props = defineProps<{
  number: number
}>()

const isRed = props.number === 6 || props.number === 8
const dots = PROBABILITY_DOTS[props.number] ?? 0
</script>

<template>
  <div class="number-token" :class="{ red: isRed }">
    <span class="number-text">{{ number }}</span>
    <div class="dots">
      <span v-for="i in dots" :key="i" class="dot" />
    </div>
  </div>
</template>

<style scoped>
.number-token {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f5ecd0;
  border: 2px solid #c9b97a;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  z-index: 1;
}

.number-text {
  font-size: 14px;
  font-weight: 700;
  color: #2c2c2c;
  line-height: 1;
}

.red .number-text {
  color: #c41e1e;
}

.dots {
  display: flex;
  gap: 2px;
  margin-top: 1px;
}

.dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #2c2c2c;
}

.red .dot {
  background: #c41e1e;
}
</style>
