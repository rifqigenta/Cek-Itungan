import { defineStore } from "pinia";
import Swal from "sweetalert2";
import type { Player, GameMode, JokerCard } from "@/types/game";
import { saveToStorage, loadFromStorage, clearStorage } from "@/utils/storage";
import { playLaughSound } from "@/utils/audio";

interface GameState {
  players: Player[];
  playerCount: number | null;
  mode: GameMode | null;
  roundInputs: Record<number, number>;
  gosongPlayerId: number | null;
  gosongAnimatingId: number | null; // ← BARU: untuk trigger animasi di card
  jokerCard: JokerCard | null; // ← BARU: kartu joker yang terpilih
  jokerFound: boolean; // ← BARU: apakah sudah dicari
}

export const useGameStore = defineStore("game", {
  state: (): GameState => ({
    players: [],
    playerCount: null,
    mode: null,
    roundInputs: {},
    gosongPlayerId: null,
    gosongAnimatingId: null, // ← BARU
    jokerCard: null, // ← BARU
    jokerFound: false, // ← BARU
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

      // if (hasValidLeaderBefore && highestBefore && highestAfter && highestBefore.id !== highestAfter.id && highestAfter.score > highestBefore.score) {
      //   playLaughSound();
      //   this.players = this.players.map((player) => (player.id === highestBefore.id ? { ...player, score: 0 } : player));
      // }
      if (hasValidLeaderBefore && highestBefore && highestAfter && highestBefore.id !== highestAfter.id && highestAfter.score > highestBefore.score) {
        playLaughSound();

        this.gosongPlayerId = highestBefore.id;
        this.gosongAnimatingId = highestBefore.id; // ← trigger animasi

        // Reset score gosong
        this.players = this.players.map((player) => (player.id === highestBefore.id ? { ...player, score: 0 } : player));

        setTimeout(() => {
          this.gosongPlayerId = null;
          this.gosongAnimatingId = null;
        }, 12000); // ← 12 detik (dalam range 10-15 detik)
      }

      // this.roundInputs = {};
      // saveToStorage(this.$state);
      this.roundInputs = {};
      // Simpan state tanpa gosong ID agar refresh tidak restore animasi
      const { gosongPlayerId, gosongAnimatingId, ...stateToSave } = this.$state;
      saveToStorage(stateToSave);

      this.checkWinner();
    },

    murni(id: number) {
      this.roundInputs[id] = 300;
    },

    drawJoker() {
      // const suits: Array<"hati" | "keriting" | "sekop" | "diamond"> = ["hati", "keriting", "sekop", "diamond"];
      // const ranks: Array<string> = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
      const suits = ["hati", "keriting", "sekop", "diamond"] as const;
      const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"] as const;
      const suitSymbols: Record<string, string> = {
        hati: "♥",
        keriting: "♣",
        sekop: "♠",
        diamond: "♦",
      };
      const suitColors: Record<(typeof suits)[number], string> = {
        hati: "red",
        diamond: "red",
        keriting: "black",
        sekop: "black",
      };

      // Total 54 kartu: 52 reguler + 2 joker
      const total = 54;
      const pick = Math.floor(Math.random() * total);

      if (pick < 52) {
        const suitIndex = Math.floor(pick / 13);
        const rankIndex = pick % 13;
        const suit = suits[suitIndex]!;
        const rank = ranks[rankIndex]!;
        this.jokerCard = {
          type: "regular",
          suit,
          rank,
          label: `${rank} ${suitSymbols[suit]}`,
          color: suitColors[suit],
        };
      } else {
        const isColor = pick === 52;
        this.jokerCard = {
          type: "joker",
          jokerType: isColor ? "joker-warna" : "joker-hitamputih",
          label: isColor ? "Joker 🃏" : "Joker ♟",
          color: isColor ? "red" : "black",
        };
      }

      this.jokerFound = true;
      saveToStorage(this.$state);
    },

    resetJoker() {
      this.jokerCard = null;
      this.jokerFound = false;
      saveToStorage(this.$state);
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
      this.gosongPlayerId = null;
      this.gosongAnimatingId = null;
      this.jokerCard = null;
      this.jokerFound = false;
      clearStorage();
    },

    // loadPersisted() {
    //   const saved = loadFromStorage<GameState>();
    //   if (saved) this.$patch(saved);
    // },
    loadPersisted() {
      const saved = loadFromStorage<GameState>();
      if (saved) {
        this.$patch(saved);
        // Selalu reset gosong state saat load ulang
        this.gosongPlayerId = null;
        this.gosongAnimatingId = null;
      }
    },
  },
});
