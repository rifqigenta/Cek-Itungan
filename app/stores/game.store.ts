// import { defineStore } from "pinia";
// import Swal from "sweetalert2";
// import type { Player, GameMode } from "@/types/game";
// import { useGameEngine } from "@/composables/useGameEngine";
// import { saveToStorage, loadFromStorage, clearStorage } from "@/utils/storage";

// interface GameState {
//   players: Player[];
//   playerCount: number | null;
//   mode: GameMode | null;
// }

// export const useGameStore = defineStore("game", {
//   state: (): GameState => ({
//     players: [],
//     playerCount: null,
//     mode: null,
//   }),

//   actions: {
//     initPlayers(count: number) {
//       this.playerCount = count;
//       this.players = Array.from({ length: count }, (_, i) => ({
//         id: i,
//         name: "",
//         score: 0,
//       }));
//       saveToStorage(this.$state);
//     },

//     setMode(mode: GameMode) {
//       this.mode = mode;
//       saveToStorage(this.$state);
//     },

//     updateName(id: number, name: string) {
//       const player = this.players.find((p) => p.id === id);
//       if (player) player.name = name;
//       saveToStorage(this.$state);
//     },

//     addScore(id: number, value: number) {
//       const { applyScore } = useGameEngine();
//       this.players = applyScore(this.players, id, value);
//       saveToStorage(this.$state);
//       this.checkWinner();
//     },

//     murni(id: number) {
//       this.addScore(id, 300);
//     },

//     async checkWinner() {
//       if (this.mode === "endless") return;

//       const target = Number(this.mode);
//       const winner = this.players.find((p) => p.score >= target);

//       if (winner) {
//         await Swal.fire({
//           title: "Selamat!",
//           text: `${winner.name || "Player"} menang!`,
//           icon: "success",
//         });

//         this.resetGame();
//       }
//     },

//     resetGame() {
//       this.players = [];
//       this.playerCount = null;
//       this.mode = null;
//       clearStorage();
//     },

//     loadPersisted() {
//       const saved = loadFromStorage<GameState>();
//       if (saved) this.$patch(saved);
//     },
//   },
// });
import { defineStore } from "pinia";
import Swal from "sweetalert2";
import type { Player, GameMode } from "@/types/game";
import { saveToStorage, loadFromStorage, clearStorage } from "@/utils/storage";

interface GameState {
  players: Player[];
  playerCount: number | null;
  mode: GameMode | null;
  roundInputs: Record<number, number>;
}

export const useGameStore = defineStore("game", {
  state: (): GameState => ({
    players: [],
    playerCount: null,
    mode: null,
    roundInputs: {},
  }),

  actions: {
    initPlayers(count: number) {
      this.playerCount = count;
      this.players = Array.from({ length: count }, (_, i) => ({
        id: i,
        name: "",
        score: 0,
      }));
      this.roundInputs = {};
      saveToStorage(this.$state);
    },

    setMode(mode: GameMode) {
      this.mode = mode;
      saveToStorage(this.$state);
    },

    updateName(id: number, name: string) {
      const player = this.players.find((p) => p.id === id);
      if (player) player.name = name;
      saveToStorage(this.$state);
    },

    setRoundInput(id: number, value: number) {
      this.roundInputs[id] = value;
    },

    // calculateRound() {
    //   const highestBefore = [...this.players].sort((a, b) => b.score - a.score)[0];

    //   // Apply semua input sekaligus
    //   this.players = this.players.map((player) => ({
    //     ...player,
    //     score: player.score + (this.roundInputs[player.id] || 0),
    //   }));

    //   const highestAfter = [...this.players].sort((a, b) => b.score - a.score)[0];

    //   // Gosong rule
    //   if (highestBefore && highestAfter && highestBefore.id !== highestAfter.id && highestAfter.score > highestBefore.score) {
    //     this.players = this.players.map((player) => (player.id === highestBefore.id ? { ...player, score: 0 } : player));
    //   }

    //   this.roundInputs = {};
    //   saveToStorage(this.$state);

    //   this.checkWinner();
    // },
    calculateRound() {
      const sortedBefore = [...this.players].sort((a, b) => b.score - a.score);

      const highestBefore = sortedBefore[0];

      const hasValidLeaderBefore = highestBefore && highestBefore.score > 0 && sortedBefore.filter((p) => p.score === highestBefore.score).length === 1;

      this.players = this.players.map((player) => ({
        ...player,
        score: player.score + (this.roundInputs[player.id] || 0),
      }));

      const sortedAfter = [...this.players].sort((a, b) => b.score - a.score);

      const highestAfter = sortedAfter[0];

      if (hasValidLeaderBefore && highestBefore && highestAfter && highestBefore.id !== highestAfter.id && highestAfter.score > highestBefore.score) {
        this.players = this.players.map((player) => (player.id === highestBefore.id ? { ...player, score: 0 } : player));
      }

      this.roundInputs = {};
      saveToStorage(this.$state);

      this.checkWinner();
    },

    murni(id: number) {
      this.roundInputs[id] = 300;
    },

    async checkWinner() {
      if (this.mode === "endless") return;

      const target = Number(this.mode);
      const winner = this.players.find((p) => p.score >= target);

      if (winner) {
        await Swal.fire({
          title: "Selamat!",
          text: `${winner.name || "Player"} menang!`,
          icon: "success",
        });

        this.resetGame();
      }
    },

    resetGame() {
      this.players = [];
      this.playerCount = null;
      this.mode = null;
      this.roundInputs = {};
      clearStorage();
    },

    loadPersisted() {
      const saved = loadFromStorage<GameState>();
      if (saved) this.$patch(saved);
    },
  },
});
