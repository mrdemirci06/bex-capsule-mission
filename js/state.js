// Modüller arasında paylaşılan oynanış durumu (tek yerden okunur/yazılır)
import { LEVELS } from './levels.js';
export const S = {
  capsulePt: null, ropes: [], ropeMeshes: [], prev: null,
  stars: [], items: [],
  game: { state: 'play', timer: 0, acts: 0, slow: false, slowE: 1, shake: 0, zoomIn: 0, zoomPunch: 0, loseReason: 'drift' },
  levelIndex: 0, daily: null, editing: false, LEVEL: LEVELS[0], STAR_POS: LEVELS[0].stars,   // daily: gunluk seviye anahtari (yyyyaagg) ya da null
  GOAL: { x: LEVELS[0].goal[0], y: LEVELS[0].goal[1], radius: 0.85 },
  perf: { frames: 0, time: 0, decided: false, low: false },
};
