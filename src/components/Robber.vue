<script setup lang="ts">
</script>

<template>
  <div class="robber">
    <div class="robber-body" />
  </div>
</template>

<style scoped>
.robber {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
}

.robber-body {
  width: 20px;
  height: 28px;
  background: #2c2c2c;
  border-radius: 10px 10px 4px 4px;
  border: 2px solid #1a1a1a;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
  position: relative;
}

.robber-body::before {
  content: '';
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #2c2c2c;
  border: 2px solid #1a1a1a;
}
</style>
