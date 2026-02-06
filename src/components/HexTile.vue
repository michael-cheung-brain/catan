<script setup lang="ts">
import type { TerrainType } from '../types/board'
import { TERRAIN_COLORS, TERRAIN_LABELS } from '../constants/board-data'

const props = defineProps<{
  terrain: TerrainType
  size: number
}>()

const width = props.size * Math.sqrt(3)
const height = props.size * 2
const color = TERRAIN_COLORS[props.terrain]
const label = TERRAIN_LABELS[props.terrain]
</script>

<template>
  <div
    class="hex-tile"
    :style="{
      width: width + 'px',
      height: height + 'px',
      backgroundColor: color,
    }"
  >
    <span class="terrain-label">{{ label }}</span>
    <slot />
  </div>
</template>

<style scoped>
.hex-tile {
  clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.terrain-label {
  font-size: 10px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  position: absolute;
  bottom: 28%;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  pointer-events: none;
}
</style>
