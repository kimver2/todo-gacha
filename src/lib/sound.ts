import { GachaRank } from '../types';
import { CharacterSoundId } from './characters';

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.12,
  endFreq?: number,
) {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  const start = ctx.currentTime + startOffset;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
  }

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playCheckSound(enabled: boolean, checked: boolean) {
  if (!enabled) return;
  if (checked) {
    playTone(523.25, 0, 0.1, 'triangle', 0.12);
    playTone(659.25, 0.06, 0.14, 'triangle', 0.12);
  } else {
    playTone(440, 0, 0.08, 'sine', 0.08, 330);
  }
}

export function playApproveSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0, 0.14, 'triangle', 0.13);
  playTone(659.25, 0.09, 0.14, 'triangle', 0.13);
  playTone(783.99, 0.18, 0.22, 'triangle', 0.15);
  playTone(1046.5, 0.28, 0.35, 'triangle', 0.14);
}

export function playGachaSound(enabled: boolean, rank: GachaRank, bonusDraw: boolean) {
  if (!enabled) return;
  if (rank === 1) {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => playTone(n, i * 0.08, 0.22, 'triangle', 0.15));
  } else if (rank === 2 || rank === 3) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => playTone(n, i * 0.08, 0.2, 'triangle', 0.14));
  } else if (bonusDraw) {
    const notes = [440, 554.37, 659.25, 880, 987.77];
    notes.forEach((n, i) => playTone(n, i * 0.075, 0.18, 'triangle', 0.13));
  } else {
    playTone(440, 0, 0.12, 'sine', 0.11);
    playTone(587.33, 0.09, 0.2, 'triangle', 0.12);
  }
}

export function playRewardSound(enabled: boolean) {
  if (!enabled) return;
  playTone(587.33, 0, 0.12, 'triangle', 0.13);
  playTone(880, 0.1, 0.28, 'triangle', 0.14);
}

export function playCharacterSound(enabled: boolean, characterId: CharacterSoundId) {
  if (!enabled) return;
  switch (characterId) {
    case 'dino':
      // 쿵쾅 우렁찬 공룡 효과음
      playTone(160, 0, 0.16, 'sawtooth', 0.1, 75);
      playTone(130, 0.14, 0.22, 'sawtooth', 0.1, 60);
      break;
    case 'rocket':
      // 슈웅 상승 발사음
      playTone(260, 0, 0.32, 'triangle', 0.12, 1180);
      playTone(880, 0.28, 0.18, 'sine', 0.1, 1320);
      break;
    case 'lion':
      // 용감한 팬파레
      playTone(392, 0, 0.12, 'sawtooth', 0.08);
      playTone(523.25, 0.1, 0.12, 'triangle', 0.13);
      playTone(659.25, 0.2, 0.24, 'triangle', 0.14);
      break;
    case 'robot':
      // 8비트 로봇 삐빅-붑
      playTone(660, 0, 0.06, 'square', 0.07);
      playTone(990, 0.07, 0.06, 'square', 0.07);
      playTone(520, 0.14, 0.08, 'square', 0.07);
      playTone(1180, 0.23, 0.12, 'square', 0.07);
      break;
    case 'soccer':
      // 슛 + 휘슬 느낌
      playTone(240, 0, 0.1, 'triangle', 0.14, 90);
      playTone(1350, 0.11, 0.16, 'sine', 0.09, 1520);
      break;
    case 'cat':
      // 야옹 피치 벤드
      playTone(740, 0, 0.14, 'sine', 0.11, 980);
      playTone(980, 0.13, 0.18, 'sine', 0.1, 620);
      break;
    case 'dog':
      // 경쾌한 멍멍 2연음
      playTone(420, 0, 0.09, 'triangle', 0.13, 560);
      playTone(480, 0.12, 0.11, 'triangle', 0.13, 640);
      break;
    case 'bunny':
      // 깡총깡총 2단 점프음
      playTone(520, 0, 0.11, 'sine', 0.12, 880);
      playTone(660, 0.14, 0.13, 'sine', 0.12, 1120);
      break;
    case 'panda':
      // 데굴데굴 통통 마림바
      playTone(392, 0, 0.09, 'sine', 0.12);
      playTone(493.88, 0.08, 0.09, 'sine', 0.12);
      playTone(587.33, 0.16, 0.14, 'sine', 0.12);
      break;
    case 'unicorn':
      // 영롱한 반짝 아르페지오
      [659.25, 783.99, 987.77, 1318.5, 1567.98].forEach((f, idx) =>
        playTone(f, idx * 0.055, 0.18, 'sine', 0.09),
      );
      break;
    case 'chick':
      // 삐약삐약 귀여운 고음
      playTone(1180, 0, 0.08, 'sine', 0.1, 1480);
      playTone(1240, 0.11, 0.09, 'sine', 0.1, 1580);
      break;
    case 'fox':
    default:
      playTone(587.33, 0, 0.1, 'triangle', 0.12, 783.99);
      playTone(880, 0.1, 0.15, 'triangle', 0.12);
      break;
  }
}
