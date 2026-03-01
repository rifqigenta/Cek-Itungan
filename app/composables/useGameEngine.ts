import type { Player } from "@/types/game";

export const useGameEngine = () => {
  const applyScore = (players: Player[], playerId: number, value: number): Player[] => {
    const highestBefore = [...players].sort((a, b) => b.score - a.score)[0];

    const updatedPlayers = players.map((player) => {
      if (player.id === playerId) {
        return {
          ...player,
          score: player.score + value,
        };
      }
      return player;
    });

    const highestAfter = [...updatedPlayers].sort((a, b) => b.score - a.score)[0];

    // Gosong rule
    if (highestBefore && highestAfter && highestBefore.id !== highestAfter.id && highestAfter.score > highestBefore.score) {
      return updatedPlayers.map((player) => (player.id === highestBefore.id ? { ...player, score: 0 } : player));
    }

    return updatedPlayers;
  };

  return { applyScore };
};
