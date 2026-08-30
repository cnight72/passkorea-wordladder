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

/**
 * 발음을 만들어 둔 주제. **실제로 `public/tts/` 에 있는 것과 같아야 한다** —
 * 여기에만 넣으면 눌러도 404 가 나는 버튼이 생긴다.
 *
 * 처음에는 1~20과(basic·living)뿐이었다. 2026-08-30 에 마케팅 사이트의 레슨이
 * 보내는 네 주제를 추가했다. 그 레슨들로 들어온 학습자에게만 소리가 안 나던 것을
 * 메운 것이다. 나머지(공공기관·한국문화·업종별전문·고용체류)는 레슨에서 아직 쓰지
 * 않아 만들지 않았다 — 필요해지면
 * `node scripts/make-app-tts.mjs --themes=public,culture,trade,system` 로 만들고
 * 여기에 더한다.
 */
const THEMES_WITH_AUDIO = new Set([
  'basic',
  'living',
  'health',
  'workplace',
  'worksite',
  'safety',
]);

let current: HTMLAudioElement | null = null;
/** `current` 가 어느 파일의 것인지. 같은 것을 또 부르면 다시 받지 않으려고 들고 있는다. */
let currentSrc: string | null = null;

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
  currentSrc = null;
}

/**
 * 같은 파일이면 이미 받아 둔 것을 다시 쓴다.
 *
 * 문제가 뜰 때 자동 재생을 시도하고 그것이 막혀도 **파일은 이미 내려받아져 있다.**
 * 그런데 버튼을 눌렀을 때 새로 만들면 그 다운로드를 버리고 처음부터 다시 받는다.
 * 한국에서는 왕복이 짧아 티가 안 나지만 회선이 느린 곳에서는 눌러도 소리가
 * 늦게 난다 — 자매 사이트에서 인도 현지 검수로 실제로 보고받은 증상이다.
 */
function playFile(src: string): void {
  try {
    if (current && currentSrc === src) {
      current.pause();
      try {
        current.currentTime = 0;
      } catch {
        // 메타데이터가 아직 안 왔으면 되감을 수 없다. 그대로 재생한다.
      }
      void current.play().catch(() => {});
      return;
    }

    stop();
    const audio = new Audio(src);
    // 자동 재생이 막히더라도 파일은 미리 받아 둔다. 버튼을 누르는 순간 나야 한다.
    audio.preload = 'auto';
    current = audio;
    currentSrc = src;
    void audio.play().catch(() => {
      // 자동 재생 차단, 404 둘 다 여기로 온다. 소리가 없을 뿐 퀴즈는 그대로 돈다.
    });
  } catch {
    // Audio 를 못 만드는 환경
  }
}

/**
 * 지금 바로 재생한다. 음소거는 보지 않는다 — 스피커 버튼을 누른 사람은 듣고 싶은 것이다.
 * 파일이 없거나 브라우저가 막으면 조용히 넘어간다.
 */
export function playWord(word: string): void {
  playFile(`/tts/${encodeURIComponent(word)}.mp3`);
}

/**
 * 한글 학습용 글자·자모 이름 발음.
 *
 * 어휘 발음과 폴더를 나눠 둔다. `그`·`이`·`시` 처럼 낱말과 겹치는 글자가 있는데,
 * 같은 폴더에 두면 어느 쪽 파일인지 알 수 없고 한쪽을 지우면 다른 쪽이 조용히
 * 깨진다. 만드는 스크립트도 다르다(`make-hangul-tts.mjs`).
 */
export function playHangul(text: string): void {
  playFile(`/tts/hangul/${encodeURIComponent(text)}.mp3`);
}

/** 인사말 발음. 자모와 같은 이유로 폴더를 나눠 둔다(`make-greetings-tts.mjs`). */
export function playGreeting(text: string): void {
  playFile(`/tts/greetings/${encodeURIComponent(text)}.mp3`);
}

/** 문제가 바뀔 때 자동으로 읽어 준다. 음소거면 아무것도 하지 않는다. */
export function playWordIfAllowed(entry: VocabEntry): void {
  if (isMuted() || !hasAudio(entry)) return;
  playWord(entry.word);
}
