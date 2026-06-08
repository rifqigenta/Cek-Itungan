<script setup lang="ts">
import { computed, ref, watch } from "vue";
const store = useGameStore();
onMounted(() => store.loadPersisted());

// Fullscreen burn overlay
const showFullscreenBurn = ref(false);

watch(
  () => store.gosongAnimatingId,
  (val) => {
    if (val !== null) {
      showFullscreenBurn.value = true;
      setTimeout(() => {
        showFullscreenBurn.value = false;
      }, 5000); // 5 detik
    }
  },
);

// Snapshot urutan player — hanya update setelah HITUNG
const sortedPlayers = ref<typeof store.players>([]);

const refreshSort = () => {
  sortedPlayers.value = [...store.players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.name.localeCompare(b.name);
  });
};

watch(
  () => store.players,
  (val) => {
    if (sortedPlayers.value.length === 0 && val.length > 0) {
      refreshSort();
    }
  },
  { immediate: true },
);

const handleHitung = () => {
  store.calculateRound();
  setTimeout(() => refreshSort(), 100);
};

// Layout: 2 kolom jika 4 player
// const isTwoCol = computed(() => store.playerCount === 4);
</script>

<template>
  <div class="max-w-md mx-auto h-screen flex flex-col p-3 overflow-hidden">
    <SetupPlayerStep v-if="!store.playerCount" />
    <SetupModeStep v-else-if="store.playerCount && !store.mode" />

    <div v-else class="flex flex-col h-full gap-2">
      <!-- Player grid -->
      <div class="flex-1 min-h-0 flex flex-col gap-2">
        <TransitionGroup name="card-sort" tag="div" class="flex flex-col gap-2 h-full">
          <PlayerCard v-for="player in sortedPlayers" :key="player.id" :player="player" :compact="true" />
        </TransitionGroup>
      </div>

      <!-- Action buttons -->
      <div class="flex flex-col gap-2 shrink-0">
        <button class="bg-green-600 text-white w-full py-3 rounded-2xl text-lg font-bold" @click="handleHitung">HITUNG</button>
        <JokerModal />
        <button class="bg-red-500 text-white w-full py-2 rounded-xl text-sm" @click="store.resetGame()">Reset Game</button>
      </div>
    </div>

    <!-- Fullscreen burn overlay saat gosong -->
    <Teleport to="body">
      <Transition name="burn-fade">
        <div v-if="showFullscreenBurn" class="fullscreen-burn pointer-events-none">
          <video src="/videos/burn.mp4" autoplay loop muted playsinline class="burn-fullvideo" />
          <div class="burn-fulloverlay"></div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style>
/* Card sort transition */
.card-sort-move {
  transition: transform 0.6s ease;
}
.card-sort-enter-active,
.card-sort-leave-active {
  transition: all 0.5s ease;
}
.card-sort-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}
.card-sort-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

/* Fullscreen burn overlay */
.fullscreen-burn {
  position: fixed;
  inset: 0;
  z-index: 9999;
  overflow: hidden;
}

.burn-fullvideo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.65;
}

.burn-fulloverlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at center, rgba(80, 20, 0, 0.4) 0%, rgba(0, 0, 0, 0.55) 100%);
}

/* Fullscreen burn transition */
.burn-fade-enter-active {
  transition: opacity 0.3s ease;
}
.burn-fade-leave-active {
  transition: opacity 0.8s ease;
}
.burn-fade-enter-from,
.burn-fade-leave-to {
  opacity: 0;
}
</style>
