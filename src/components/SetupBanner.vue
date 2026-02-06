<script setup lang="ts">
import { computed } from 'vue'
import { useGame } from '../composables/useGame'

const { phase, isHumanTurn, currentPlayer } = useGame()

const message = computed(() => {
  if (!isHumanTurn.value) {
    return `${currentPlayer.value.name} is placing...`
  }
  if (phase.value === 'setup_settlement') return 'Click a vertex to place your settlement'
  if (phase.value === 'setup_road') return 'Click an edge to place your road'
  return ''
})

const show = computed(() => phase.value === 'setup_settlement' || phase.value === 'setup_road')
</script>

<template>
  <div v-if="show" class="setup-banner">
    {{ message }}
  </div>
</template>

<style scoped>
.setup-banner {
  background: rgba(230, 126, 34, 0.9);
  color: white;
  padding: 8px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}
</style>
