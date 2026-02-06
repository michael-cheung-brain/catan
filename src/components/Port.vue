<script setup lang="ts">
import type { PortType } from '../types/board'
import { RESOURCE_COLORS } from '../constants/board-data'

const props = defineProps<{
  type: PortType
}>()

const isGeneric = props.type === '3:1'
const ratioText = isGeneric ? '3:1' : '2:1'
const resourceLabel = isGeneric ? '' : props.type.charAt(0).toUpperCase() + props.type.slice(1)
const accentColor = isGeneric ? '#5a4a3a' : (RESOURCE_COLORS[props.type] ?? '#5a4a3a')
</script>

<template>
  <div class="port" :style="{ borderColor: accentColor }">
    <span class="port-ratio" :style="{ color: accentColor }">{{ ratioText }}</span>
    <span v-if="!isGeneric" class="port-resource">{{ resourceLabel }}</span>
  </div>
</template>

<style scoped>
.port {
  background: #f5ecd0;
  border: 2px solid;
  border-radius: 6px;
  padding: 2px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  white-space: nowrap;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  z-index: 3;
}

.port-ratio {
  font-size: 11px;
  font-weight: 700;
  line-height: 1.2;
}

.port-resource {
  font-size: 8px;
  font-weight: 600;
  color: #5a4a3a;
  text-transform: uppercase;
  line-height: 1;
}
</style>
