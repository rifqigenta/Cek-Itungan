export function playLaughSound() {
  const audio = new Audio("/sounds/ketawa_cat.mp3");

  audio.volume = 1;

  navigator.vibrate?.([200, 100, 200]);

  audio.play().catch((err) => {
    console.error(err);
  });
}
