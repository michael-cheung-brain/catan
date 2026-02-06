<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'
import { useGame } from '../composables/useGame'

const { log } = useGame()
const logContainer = ref<HTMLElement | null>(null)

const PLAYER_COLORS_HEX: Record<string, string> = {
  red: '#e74c3c',
  blue: '#3498db',
  orange: '#e67e22',
  white: '#ecf0f1',
}

const recentLog = computed(() => log.value.slice(-50))

watch(() => log.value.length, async () => {
  await nextTick()
  if (logContainer.value) {
    logContainer.value.scrollTop = logContainer.value.scrollHeight
  }
})
</script>

<template>
  <div class="game-log" ref="logContainer">
    <div
      v-for="(entry, i) in recentLog"
      :key="i"
      class="log-entry"
    >
      <span
        v-if="entry.playerColor"
        class="log-dot"
        :style="{ background: PLAYER_COLORS_HEX[entry.playerColor] }"
      ></span>
      <span class="log-text">{{ entry.message }}</span>
    </div>
  </div>
</template>

<style scoped>
.game-log {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  padding: 8px;
  max-height: 120px;
  overflow-y: auto;
  font-size: 12px;
}

.game-log::-webkit-scrollbar {
  width: 6px;
}

.game-log::-webkit-scrollbar-track {
  background: transparent;
}

.game-log::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.log-entry {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 0;
  opacity: 0.8;
}

.log-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.log-text {
  line-height: 1.3;
}
</style>
