/**
 * 한글 자모 학습 화면에서 쓸 발음 mp3 를 만든다.
 *
 *   node scripts/make-hangul-tts.mjs
 *   node scripts/make-hangul-tts.mjs --force      이미 있어도 다시
 *
 * 대상은 `src/data/hangul.ts` 에서 읽는다. 140칸 표(자음 14 × 모음 10)와 자모
 * 이름, 쌍자음 이름, 복합모음, 받침 예시까지 190개 남짓이다.
 *
 * 출력은 `public/tts/hangul/` 로, 어휘 발음(`public/tts/`)과 폴더를 나눈다.
 * `그`·`이`·`시` 처럼 낱말과 겹치는 글자가 있어서 같은 폴더에 두면 어느 쪽
 * 파일인지 알 수 없고, 한쪽을 지우면 다른 쪽이 조용히 깨진다.
 *
 * **이 스크립트는 video/ 안에 있어야 한다.** msedge-tts 가 video/node_modules 에
 * 설치돼 있어서, 밖에 두면 ERR_MODULE_NOT_FOUND 가 난다(cwd 와 무관하다).
 *
 * 말하기 속도를 어휘(-15%)보다 더 낮춘다. 글자 하나는 길이가 짧아 기본 속도로는
 * 자음이 뭉개져 들린다 — 자모를 처음 배우는 사람에게는 그 구간이 전부다.
 */
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { createWriteStream, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const APP_DIR = join(HERE, '..', '..');
const DATA = join(APP_DIR, 'src', 'data', 'hangul.ts');
const OUT_DIR = join(APP_DIR, 'public', 'tts', 'hangul');

function arg(name, fallback) {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
}

const voice = arg('voice', 'ko-KR-SunHiNeural');
const rate = arg('rate', '-25%');
const force = process.argv.includes('--force');

/**
 * 유니코드 한글 음절 조합. `src/data/hangul.ts` 의 `compose` 와 같은 것이다.
 * .ts 를 그대로 import 할 수 없어 여기에 한 벌 더 둔다 — 유니코드 표준이라
 * 바뀌지 않는 값이고, 결과는 원본 표와 대조해 확인했다.
 */
const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const MEDIALS = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const compose = (c, v) =>
  String.fromCharCode(0xac00 + (INITIALS.indexOf(c) * 21 + MEDIALS.indexOf(v)) * 28);

const src = readFileSync(DATA, 'utf8');

/** `export const NAME: ... = [ ... ];` 한 덩어리를 잘라낸다 */
function block(name) {
  const start = src.indexOf(`export const ${name}`);
  if (start < 0) throw new Error(`${name} 을 찾지 못했다`);
  const open = src.indexOf('[', start);
  const close = src.indexOf('\n];', open);
  return src.slice(open, close);
}

const field = (text, key) => [...text.matchAll(new RegExp(`${key}: '([^']+)'`, 'g'))].map((m) => m[1]);

const vowels = field(block('VOWELS'), 'jamo');
const consonantsBlock = block('CONSONANTS');
const consonants = field(consonantsBlock, 'jamo');
const names = field(consonantsBlock, 'name');
const tenseNames = field(block('TENSE_CONSONANTS'), 'name');
const complexSyllables = field(block('COMPLEX_VOWELS'), 'syllable');
// 받침 예시는 문자열 배열이라 따옴표만 훑는다: examples: ['낟', '낫', ...]
const finals = [...block('FINAL_RULES').matchAll(/examples: \[([^\]]+)\]/g)]
  .flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));

if (vowels.length !== 10 || consonants.length !== 14) {
  throw new Error(`자모 개수가 예상과 다르다 (모음 ${vowels.length}, 자음 ${consonants.length})`);
}

const targets = new Set();
for (const c of consonants) for (const v of vowels) targets.add(compose(c, v));
for (const n of names) targets.add(n);
for (const n of tenseNames) targets.add(n);
for (const s of complexSyllables) targets.add(s);
for (const f of finals) targets.add(f);

const list = [...targets].filter(Boolean);

mkdirSync(OUT_DIR, { recursive: true });

const format =
  OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3 ?? OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3;

let tts = null;
async function connect() {
  tts = new MsEdgeTTS();
  await tts.setMetadata(voice, format);
}
await connect();

/** 연달아 요청하면 중간에 끊길 수 있다. 끊기면 다시 붙어서 이어간다. */
async function speak(text) {
  const path = join(OUT_DIR, `${text}.mp3`);
  if (!force && existsSync(path) && statSync(path).size > 0) return 'skip';

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const { audioStream } = tts.toStream(text, { rate });
      await pipeline(audioStream, createWriteStream(path));
      if (statSync(path).size > 0) return 'made';
      throw new Error('빈 파일');
    } catch (err) {
      console.log(`  재시도 ${attempt}/3 — ${text}: ${err.message}`);
      try {
        tts.close();
      } catch {
        /* 이미 닫혔으면 무시 */
      }
      await new Promise((r) => setTimeout(r, 1000 * attempt));
      await connect();
    }
  }
  return 'fail';
}

console.log(`${list.length}개 대상 (음절 ${consonants.length * vowels.length}, 자모 이름 ${names.length + tenseNames.length}, 복합모음 ${complexSyllables.length}, 받침 예시 ${finals.length}) → public/tts/hangul/`);

let made = 0;
let skipped = 0;
const failed = [];

for (let i = 0; i < list.length; i += 1) {
  const result = await speak(list[i]);
  if (result === 'made') made += 1;
  else if (result === 'skip') skipped += 1;
  else failed.push(list[i]);

  if ((i + 1) % 50 === 0) console.log(`  ... ${i + 1}/${list.length}`);
}

try {
  tts.close();
} catch {
  /* 이미 닫혔으면 무시 */
}

console.log('');
console.log(`생성 ${made} / 건너뜀 ${skipped} / 실패 ${failed.length}`);
if (failed.length) console.log(`실패: ${failed.join(', ')}`);
