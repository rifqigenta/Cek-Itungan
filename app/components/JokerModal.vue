<script setup lang="ts">
import { ref, computed } from "vue";

const store = useGameStore();
const isOpen = ref(false);
const isShuffling = ref(false);

const open = () => (isOpen.value = true);
const close = () => (isOpen.value = false);

const cardColor = computed(() => (store.jokerCard?.color === "red" ? "text-red-600" : "text-gray-900"));

const drawCard = async () => {
  isShuffling.value = true;
  await new Promise((r) => setTimeout(r, 1800)); // durasi animasi shuffle
  store.drawJoker();
  isShuffling.value = false;
};

defineExpose({ open });
</script>

<template>
  <!-- Tombol trigger -->
  <button class="bg-yellow-500 text-white w-full py-3 rounded-xl font-bold text-lg" @click="open">🃏 Joker</button>

  <!-- Modal Overlay -->
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" @click.self="close">
        <div class="bg-white rounded-3xl shadow-2xl w-80 p-6 relative">
          <!-- Close button -->
          <button class="absolute top-3 right-4 text-gray-400 hover:text-gray-700 text-2xl" @click="close">×</button>

          <h2 class="text-xl font-bold text-center mb-4">🃏 Cari Joker</h2>

          <!-- Kartu belum dicari -->
          <div v-if="!store.jokerFound && !isShuffling" class="flex justify-center mb-5">
            <div class="w-28 h-40 bg-gradient-to-br from-purple-600 to-indigo-800 rounded-2xl shadow-lg flex items-center justify-center border-4 border-white">
              <span class="text-white text-5xl font-black">?</span>
            </div>
          </div>

          <!-- Animasi shuffle -->
          <div v-if="isShuffling" class="flex justify-center mb-5">
            <div class="shuffle-deck">
              <div v-for="n in 5" :key="n" class="deck-card" :style="`--n: ${n}`"></div>
            </div>
          </div>

          <!-- Kartu hasil -->
          <div v-if="store.jokerFound && !isShuffling" class="flex justify-center mb-5">
            <div class="w-28 h-40 bg-white rounded-2xl shadow-xl flex flex-col items-center justify-center border-4" :class="store.jokerCard?.color === 'red' ? 'border-red-400' : 'border-gray-700'">
              <span class="text-4xl font-black" :class="cardColor">
                {{ store.jokerCard?.label }}
              </span>
              <span class="text-4xl font-black" :class="cardColor">
                {{ store.jokerCard?.symbol }}
              </span>
              <span v-if="store.jokerCard?.type === 'joker'" class="text-xs text-gray-500 mt-1">
                {{ store.jokerCard?.jokerType === "joker-warna" ? "Warna" : "Hitam Putih" }}
              </span>
            </div>
          </div>

          <!-- Tombol aksi -->
          <div class="space-y-2">
            <button v-if="!store.jokerFound" class="bg-purple-600 text-white w-full py-3 rounded-xl font-bold disabled:opacity-50" :disabled="isShuffling" @click="drawCard">
              {{ isShuffling ? "Mengocok kartu..." : "🔀 Cari Joker" }}
            </button>

            <button v-if="store.jokerFound" class="bg-gray-200 text-gray-700 w-full py-2 rounded-xl" @click="store.resetJoker()">🔄 Reset Joker</button>

            <button class="bg-gray-100 text-gray-500 w-full py-2 rounded-xl" @click="close">Tutup</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* Modal fade transition */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

/* Shuffle deck animation */
.shuffle-deck {
  position: relative;
  width: 7rem;
  height: 10rem;
}

.deck-card {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #6d28d9, #4f46e5);
  border-radius: 1rem;
  border: 3px solid white;
  animation: shuffleCard 0.4s ease-in-out infinite alternate;
  animation-delay: calc(var(--n) * 0.08s);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

@keyframes shuffleCard {
  0% {
    transform: translateX(0) rotate(0deg) translateY(0);
  }
  50% {
    transform: translateX(calc(var(--n) * 4px - 10px)) rotate(calc(var(--n) * 4deg - 10deg)) translateY(-4px);
  }
  100% {
    transform: translateX(calc(var(--n) * -3px + 8px)) rotate(calc(var(--n) * -3deg + 6deg));
  }
}
</style>
