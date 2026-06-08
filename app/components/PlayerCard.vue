<!-- <script setup lang="ts">
import { computed } from "vue";
import type { Player } from "@/types/game";

const props = defineProps<{ player: Player }>();
const store = useGameStore();

const inputValue = computed<string>({
  get: () => String(store.roundInputs[props.player.id] ?? ""),
  set: (val) => {
    if (val === "" || val === "-") {
      return;
    }

    const parsed = Number(val);

    if (!isNaN(parsed)) {
      store.setRoundInput(props.player.id, parsed);
    }
  },
});
</script>

<template>
  <div class="bg-white p-4 rounded-2xl shadow">
    <input class="border p-2 w-full mb-2 rounded" placeholder="Nama Player" :value="player.name" @input="store.updateName(player.id, ($event.target as HTMLInputElement).value)" />

    <div class="text-2xl font-bold text-center mb-3">
      {{ player.score }}
    </div>

    <input v-model="inputValue" type="number" inputmode="numeric" class="border p-2 rounded w-full" placeholder="+/- Point" />

    <button class="mt-3 bg-purple-600 text-white w-full py-2 rounded-xl" @click="store.murni(player.id)">Murni (+300)</button>
  </div>
</template> -->

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Player } from "@/types/game";

const props = defineProps<{ player: Player; compact?: boolean }>();
const store = useGameStore();

const inputValue = computed<string>({
  get: () => String(store.roundInputs[props.player.id] ?? ""),
  set: (val) => {
    if (val === "" || val === "-") return;
    const parsed = Number(val);
    if (!isNaN(parsed)) store.setRoundInput(props.player.id, parsed);
  },
});

// Animasi gosong
const isGosong = computed(() => store.gosongAnimatingId === props.player.id);
const showFire = ref(false);

watch(isGosong, (val) => {
  if (val) {
    console.log("val: ", val);
    showFire.value = true;
    // Setelah 12 detik, matikan efek api
    setTimeout(() => {
      showFire.value = false;
      val = false;
      console.log("val after: ", val);
    }, 12000);
  }
});
</script>

<template>
  <!-- <div class="relative overflow-hidden p-4 rounded-2xl shadow transition-all duration-700" :class="[!isGosong ? 'bg-gray-400 border-2 border-gray-600 scale-95 opacity-80' : 'bg-white']"> -->
  <div class="relative overflow-hidden rounded-2xl shadow transition-all duration-700 h-full" :class="[isGosong ? 'gosong-card scale-95' : 'bg-white', 'p-2 text-sm']">
    <!-- Efek Api / Laser saat gosong -->
    <!-- Fire projectile + burn overlay -->
    <div v-if="showFire" class="burn-overlay pointer-events-none">
      <!-- Video burn background -->
      <video class="burn-video" src="/videos/burn.mp4" autoplay loop muted playsinline />
      <!-- Burn overlay background (dark tint) -->
      <div class="burn-bg"></div>
      <!-- Fire projectiles -->
      <!-- <div v-for="n in 12" :key="n" class="fire-projectile" :style="`--i: ${n}`">🔥</div> -->
      <!-- Ember/spark -->
      <div v-for="n in 8" :key="`e${n}`" class="ember" :style="`--i: ${n}`"></div>
      <!-- Teks GOSONG -->
      <div class="gosong-text">ADUH GOSONGGG AWOKWWOKWOK!</div>
    </div>

    <input class="border p-2 w-full mb-2 rounded" placeholder="Nama Player" :value="player.name" @input="store.updateName(player.id, ($event.target as HTMLInputElement).value)" />

    <!-- <div class="text-2xl font-bold text-center mb-3" :class="isGosong ? 'text-gray-700' : ''"> -->
    <div class="font-bold text-center mb-2" :class="[isGosong ? 'text-gray-700' : '', compact ? 'text-xl' : 'text-2xl']">
      {{ player.score }}
      <span v-if="isGosong" class="text-sm font-normal text-gray-600 block">💀 GOSONG!</span>
    </div>

    <input v-model="inputValue" type="number" inputmode="numeric" class="border p-2 rounded w-full" placeholder="+/- Point" />

    <button class="mt-3 bg-purple-600 text-white w-full py-2 rounded-xl" @click="store.murni(player.id)">Murni (+300)</button>
  </div>
</template>

<style scoped>
/* Card gosong state */
.gosong-card {
  background: linear-gradient(135deg, #2a2a2a, #111111) !important;
  border: 2px solid #444;
}

/* Burn overlay container */
.burn-overlay {
  position: absolute;
  inset: 0;
  z-index: 10;
  border-radius: 1rem;
  overflow: hidden;
}

/* Background burn effect — bara menyala */
/* Video burn */
.burn-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 1rem;
  opacity: 0.85;
  mix-blend-mode: screen;
}

/* Dark tint overlay di atas video */
.burn-bg {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at center, rgba(120, 40, 0, 0.55) 0%, rgba(60, 10, 0, 0.65) 50%, rgba(0, 0, 0, 0.75) 100%);
  animation: burnPulse 0.6s ease-in-out infinite alternate;
  border-radius: 1rem;
}

@keyframes burnPulse {
  0% {
    opacity: 0.6;
    transform: scale(1);
  }
  100% {
    opacity: 1;
    transform: scale(1.03);
  }
}

/* Fire projectile beterbangan masuk dari luar card */
.fire-projectile {
  position: absolute;
  font-size: 1.4rem;
  animation: fireShot 0.8s ease-out infinite;
  animation-delay: calc(var(--i) * 0.12s);
  /* posisi awal acak di sekeliling card */
  left: calc(var(--i) * 8%);
  bottom: -10%;
  filter: drop-shadow(0 0 6px #ff4500);
}

@keyframes fireShot {
  0% {
    transform: translateY(0) scale(0.8) rotate(0deg);
    opacity: 1;
  }
  50% {
    transform: translateY(-50px) scale(1.3) rotate(15deg);
    opacity: 0.9;
  }
  100% {
    transform: translateY(-110px) scale(0.4) rotate(-10deg);
    opacity: 0;
  }
}

/* Ember/spark kecil */
.ember {
  position: absolute;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: radial-gradient(circle, #ffdd00, #ff4500);
  animation: emberFloat 1s ease-out infinite;
  animation-delay: calc(var(--i) * 0.18s);
  left: calc(var(--i) * 12%);
  bottom: 10%;
  box-shadow: 0 0 6px #ff6600;
}

@keyframes emberFloat {
  0% {
    transform: translateY(0) translateX(0) scale(1);
    opacity: 1;
  }
  40% {
    transform: translateY(-40px) translateX(calc(var(--i) * 3px - 12px)) scale(1.2);
    opacity: 0.8;
  }
  100% {
    transform: translateY(-90px) translateX(calc(var(--i) * 6px - 24px)) scale(0.2);
    opacity: 0;
  }
}

/* Teks GOSONG */
.gosong-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #ffdd00;
  font-weight: 900;
  font-size: 1.1rem;
  text-shadow:
    0 0 10px #ff4500,
    0 0 20px #ff6600,
    0 0 4px #000;
  animation:
    gosongPop 0.5s ease-out forwards,
    gosongGlow 0.8s ease-in-out infinite alternate 0.5s;
  white-space: nowrap;
  z-index: 20;
}

@keyframes gosongPop {
  0% {
    transform: translate(-50%, -50%) scale(0.3);
    opacity: 0;
  }
  70% {
    transform: translate(-50%, -50%) scale(1.2);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 1;
  }
}

@keyframes gosongGlow {
  0% {
    text-shadow:
      0 0 10px #ff4500,
      0 0 20px #ff6600;
  }
  100% {
    text-shadow:
      0 0 20px #ffdd00,
      0 0 40px #ff4500,
      0 0 6px #fff;
  }
}
</style>
