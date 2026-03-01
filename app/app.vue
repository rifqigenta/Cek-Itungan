<script setup lang="ts">
const store = useGameStore();
onMounted(() => store.loadPersisted());
</script>

<template>
  <div class="max-w-md mx-auto min-h-screen p-4">
    <SetupPlayerStep v-if="!store.playerCount" />

    <SetupModeStep v-else-if="store.playerCount && !store.mode" />

    <div v-else class="space-y-4">
      <PlayerCard v-for="player in store.players" :key="player.id" :player="player" />
      <button class="bg-green-600 text-white w-full py-4 rounded-2xl text-lg font-bold" @click="store.calculateRound()">HITUNG</button>

      <button class="bg-red-500 text-white w-full py-3 rounded-xl" @click="store.resetGame()">Reset Game</button>
    </div>
  </div>
</template>
