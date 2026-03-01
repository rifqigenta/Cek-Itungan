<script setup lang="ts">
const store = useGameStore();
</script>

<template>
  <div class="p-6 text-center">
    <h1 class="text-xl font-bold mb-6">Main Sampai Berapa?</h1>

    <div class="flex flex-col gap-3">
      <button class="bg-blue-500 text-white py-3 rounded-xl" @click="store.setMode('1000')">1000</button>

      <button class="bg-blue-500 text-white py-3 rounded-xl" @click="store.setMode('2000')">2000</button>

      <button class="bg-gray-700 text-white py-3 rounded-xl" @click="store.setMode('endless')">Endless</button>
    </div>
  </div>
</template>
