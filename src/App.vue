<template>
  <div id="app-container">
    <RadioPlayer />
  </div>
</template>

<script setup>
import RadioPlayer from './components/RadioPlayer.vue'
</script>

<style scoped>
#app-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #1a1a1a;
}
</style>