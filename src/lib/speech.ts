/**
 * 단어 발음.
 *
 * 브라우저 내장 `speechSynthesis` 는 쓰지 않는다. 네팔·베트남 사용자 폰에 한국어
 * 음성이 없으면 그냥 무음이고, 있어도 목소리가 제각각이다. 대신 영상과 같은 목소리
 * (Edge 신경망 `ko-KR-SunHiNeural`)로 미리 만들어 둔 mp3 를 튼다.
 * 파일은 `video/scripts/make-app-tts.mjs` 가 만들고 `public/tts/` 에 있다.
 *
 * **첫 문제는 소리가 안 날 수 있다.** 브라우저가 사용자 조작 전 자동 재생을 막는데
 * 이 앱은 열자마자 문제를 띄운다. 그래서 차단을 따로 추적하지 않고 조용히 넘긴다 —
 * 사용자가 한 번 누르면 그다음부터는 브라우저가 알아서 허용한다. 그때까지는
 * 스피커 버튼이 있다.
 */
import type { VocabEntry } from '../data/vocab';
import { themeOfSection } from '../data/vocab';

const MUTE_KEY = 'passkorea.tts.muted';

/** 발음을 만들어 둔 범위. make-app-tts.mjs 의 기본값(1~20과)과 같아야 한다. */
const THEMES_WITH_AUDIO = new Set(['basic', 'living']);

let current: HTMLAudioElement | null = null;

export function hasAudio(entry: VocabEntry): boolean {
  const theme = themeOfSection(entry.section)?.id;
  return theme !== undefined && THEMES_WITH_AUDIO.has(theme);
}

export function isMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    // 시크릿 모드나 저장소 차단
    return false;
  }
}

export function setMuted(muted: boolean): void {
  if (muted) stop();
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // 저장이 안 돼도 이번 세션에는 동작한다
  }
}

export function stop(): void {
  current?.pause();
  current = null;
}

/**
 * 지금 바로 재생한다. 음소거는 보지 않는다 — 스피커 버튼을 누른 사람은 듣고 싶은 것이다.
 * 파일이 없거나 브라우저가 막으면 조용히 넘어간다.
 */
export function playWord(word: string): void {
  try {
    stop();
    const audio = new Audio(`/tts/${encodeURIComponent(word)}.mp3`);
    current = audio;
    void audio.play().catch(() => {
      // 자동 재생 차단, 404 둘 다 여기로 온다. 소리가 없을 뿐 퀴즈는 그대로 돈다.
    });
  } catch {
    // Audio 를 못 만드는 환경
  }
}

/** 문제가 바뀔 때 자동으로 읽어 준다. 음소거면 아무것도 하지 않는다. */
export function playWordIfAllowed(entry: VocabEntry): void {
  if (isMuted() || !hasAudio(entry)) return;
  playWord(entry.word);
}
