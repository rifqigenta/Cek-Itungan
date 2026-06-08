// export type GameMode = "1000" | "2000" | "endless";

// export interface Player {
//   id: number;
//   name: string;
//   score: number;
// }

export type GameMode = "1000" | "2000" | "endless";

export interface Player {
  id: number;
  name: string;
  score: number;
}

export type CardSuit = "hati" | "keriting" | "sekop" | "diamond";
export type CardRank = "A" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K";
export type JokerType = "joker-warna" | "joker-hitamputih";

export interface JokerCard {
  type: "regular" | "joker";
  suit?: CardSuit;
  rank?: CardRank;
  jokerType?: JokerType;
  label: string; // contoh: "A ♥" atau "Joker 🃏"
  symbol?: string;
  color: string; // "red" | "black"
}
