<script setup lang="ts">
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
</template>
