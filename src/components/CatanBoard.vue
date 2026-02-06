<script setup lang="ts">
import HexTileComp from './HexTile.vue'
import NumberToken from './NumberToken.vue'
import Robber from './Robber.vue'
import PortComp from './Port.vue'
import { getTileX, getTileY, getPortPosition, HEX_SIZE, hexWidth, hexHeight, boardWidth, boardHeight } from '../composables/useBoard'
import { useGame } from '../composables/useGame'

const {
  board, players, phase, isHumanTurn,
  validSettlements, validRoads, validCities, validRobberTiles,
  dispatchAction,
} = useGame()

const PLAYER_COLORS_HEX: Record<string, string> = {
  red: '#e74c3c',
  blue: '#3498db',
  orange: '#e67e22',
  white: '#ecf0f1',
}

function onVertexClick(vertexId: string) {
  if (!isHumanTurn.value) return
  const p = phase.value
  if (p === 'setup_settlement' || p === 'main') {
    if (validSettlements.value.includes(vertexId)) {
      dispatchAction({ type: 'place_settlement', vertexId })
      return
    }
  }
  if (p === 'main') {
    if (validCities.value.includes(vertexId)) {
      dispatchAction({ type: 'place_city', vertexId })
    }
  }
}

function onEdgeClick(edgeId: string) {
  if (!isHumanTurn.value) return
  if (validRoads.value.includes(edgeId)) {
    dispatchAction({ type: 'place_road', edgeId })
  }
}

function onTileClick(tileId: number) {
  if (!isHumanTurn.value) return
  if (phase.value === 'robber_move' && validRobberTiles.value.includes(tileId)) {
    dispatchAction({ type: 'move_robber', tileId })
  }
}

function getSettlementPoints(x: number, y: number): string {
  // House shape: 10px wide, 12px tall
  const w = 6, h = 4, roof = 5
  return [
    `${x},${y - h - roof}`,
    `${x + w},${y - h}`,
    `${x + w},${y + h}`,
    `${x - w},${y + h}`,
    `${x - w},${y - h}`,
  ].join(' ')
}

function getCityPoints(x: number, y: number): string {
  const w = 8, h = 5, roof = 6
  return [
    `${x - 2},${y - h - roof}`,
    `${x + w},${y - h}`,
    `${x + w},${y + h + 2}`,
    `${x - w},${y + h + 2}`,
    `${x - w},${y - h}`,
  ].join(' ')
}

function getPlayerColor(playerId: number): string {
  const p = players.value[playerId]
  return p ? (PLAYER_COLORS_HEX[p.color] ?? '#fff') : '#fff'
}

// SVG offset to match board-inner padding
const svgOffsetX = 40
const svgOffsetY = 40
</script>

<template>
  <div class="board-wrapper">
    <div
      class="board"
      :style="{
        width: boardWidth + 'px',
        height: boardHeight + 'px',
      }"
    >
      <div class="board-inner">
        <!-- Hex tiles -->
        <div
          v-for="tile in board.tiles"
          :key="'tile-' + tile.id"
          class="hex-wrapper"
          :style="{
            left: getTileX(tile) + 'px',
            top: getTileY(tile) + 'px',
          }"
        >
          <HexTileComp :terrain="tile.terrain" :size="HEX_SIZE">
            <NumberToken v-if="tile.number !== null && !tile.hasRobber" :number="tile.number" />
            <Robber v-if="tile.hasRobber" />
          </HexTileComp>
        </div>

        <!-- Ports -->
        <div
          v-for="port in board.ports"
          :key="'port-' + port.id"
          class="port-wrapper"
          :style="{
            left: getPortPosition(port, board.tiles).x + 'px',
            top: getPortPosition(port, board.tiles).y + 'px',
          }"
        >
          <PortComp :type="port.type" />
        </div>
      </div>

      <!-- SVG Overlay for game pieces -->
      <svg
        class="board-svg"
        :width="boardWidth"
        :height="boardHeight"
        :viewBox="`0 0 ${boardWidth} ${boardHeight}`"
      >
        <!-- Robber hex highlight -->
        <template v-if="phase === 'robber_move' && isHumanTurn">
          <circle
            v-for="tileId in validRobberTiles"
            :key="'robber-' + tileId"
            :cx="getTileX(board.tiles[tileId]!) + hexWidth / 2 + svgOffsetX"
            :cy="getTileY(board.tiles[tileId]!) + hexHeight / 2 + svgOffsetY"
            :r="HEX_SIZE * 0.7"
            fill="rgba(255, 0, 0, 0.2)"
            stroke="rgba(255, 0, 0, 0.5)"
            :stroke-width="2"
            class="clickable-overlay"
            @click="onTileClick(tileId)"
          />
        </template>

        <!-- Placed roads -->
        <template v-for="player in players" :key="'roads-' + player.id">
          <line
            v-for="edgeId in player.roads"
            :key="'road-' + player.id + '-' + edgeId"
            :x1="board.edgeById[edgeId]!.pixelX1 + svgOffsetX"
            :y1="board.edgeById[edgeId]!.pixelY1 + svgOffsetY"
            :x2="board.edgeById[edgeId]!.pixelX2 + svgOffsetX"
            :y2="board.edgeById[edgeId]!.pixelY2 + svgOffsetY"
            :stroke="getPlayerColor(player.id)"
            stroke-width="6"
            stroke-linecap="round"
          />
        </template>

        <!-- Placed settlements -->
        <template v-for="player in players" :key="'sett-' + player.id">
          <polygon
            v-for="vId in player.settlements"
            :key="'settlement-' + player.id + '-' + vId"
            :points="getSettlementPoints(
              board.vertexById[vId]!.pixelX + svgOffsetX,
              board.vertexById[vId]!.pixelY + svgOffsetY
            )"
            :fill="getPlayerColor(player.id)"
            stroke="#333"
            stroke-width="1.5"
          />
        </template>

        <!-- Placed cities -->
        <template v-for="player in players" :key="'city-' + player.id">
          <polygon
            v-for="vId in player.cities"
            :key="'city-' + player.id + '-' + vId"
            :points="getCityPoints(
              board.vertexById[vId]!.pixelX + svgOffsetX,
              board.vertexById[vId]!.pixelY + svgOffsetY
            )"
            :fill="getPlayerColor(player.id)"
            stroke="#333"
            stroke-width="2"
          />
        </template>

        <!-- Clickable road edges -->
        <template v-if="isHumanTurn && validRoads.length > 0">
          <line
            v-for="edgeId in validRoads"
            :key="'valid-road-' + edgeId"
            :x1="board.edgeById[edgeId]!.pixelX1 + svgOffsetX"
            :y1="board.edgeById[edgeId]!.pixelY1 + svgOffsetY"
            :x2="board.edgeById[edgeId]!.pixelX2 + svgOffsetX"
            :y2="board.edgeById[edgeId]!.pixelY2 + svgOffsetY"
            stroke="rgba(255, 255, 255, 0.5)"
            stroke-width="8"
            stroke-linecap="round"
            class="clickable-overlay edge-pulse"
            @click="onEdgeClick(edgeId)"
          />
        </template>

        <!-- Clickable vertex circles for settlements -->
        <template v-if="isHumanTurn && validSettlements.length > 0">
          <circle
            v-for="vId in validSettlements"
            :key="'valid-settlement-' + vId"
            :cx="board.vertexById[vId]!.pixelX + svgOffsetX"
            :cy="board.vertexById[vId]!.pixelY + svgOffsetY"
            r="10"
            fill="rgba(255, 255, 255, 0.5)"
            stroke="rgba(255, 255, 255, 0.8)"
            stroke-width="2"
            class="clickable-overlay vertex-pulse"
            @click="onVertexClick(vId)"
          />
        </template>

        <!-- Clickable vertex circles for cities -->
        <template v-if="isHumanTurn && phase === 'main' && validCities.length > 0">
          <circle
            v-for="vId in validCities"
            :key="'valid-city-' + vId"
            :cx="board.vertexById[vId]!.pixelX + svgOffsetX"
            :cy="board.vertexById[vId]!.pixelY + svgOffsetY"
            r="12"
            fill="rgba(255, 215, 0, 0.4)"
            stroke="rgba(255, 215, 0, 0.8)"
            stroke-width="2"
            class="clickable-overlay vertex-pulse"
            @click="onVertexClick(vId)"
          />
        </template>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.board-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.board {
  background: #1a6dad;
  border-radius: 16px;
  position: relative;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
}

.board-inner {
  position: relative;
  top: 40px;
  left: 40px;
}

.board-svg {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 10;
}

.hex-wrapper {
  position: absolute;
}

.port-wrapper {
  position: absolute;
}

.clickable-overlay {
  pointer-events: auto;
  cursor: pointer;
}

.vertex-pulse {
  animation: pulse 1.5s ease-in-out infinite;
}

.edge-pulse {
  animation: edgePulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

@keyframes edgePulse {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 0.7; }
}
</style>
