<script setup lang="ts">
const store = useGameStore();
</script>

<template>
  <div class="p-6 text-center">
    <h1 class="text-xl font-bold mb-6">Pilih Jumlah Player</h1>

    <div class="flex justify-center gap-4">
      <button class="bg-blue-500 text-white px-6 py-3 rounded-xl" @click="store.initPlayers(3)">3 Player</button>

      <button class="bg-green-500 text-white px-6 py-3 rounded-xl" @click="store.initPlayers(4)">4 Player</button>
    </div>
  </div>
</template>
