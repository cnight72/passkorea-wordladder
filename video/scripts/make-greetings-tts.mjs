/**
 * 인사말 학습 화면에서 쓸 발음 mp3 를 만든다.
 *
 *   node scripts/make-greetings-tts.mjs
 *   node scripts/make-greetings-tts.mjs --force      이미 있어도 다시
 *
 * 대상은 `src/data/greetings.ts` 에서 읽는다. 20개 안팎이다.
 *
 * 출력은 `public/tts/greetings/` 로, 어휘·자모와 폴더를 나눈다. 자모와 같은 이유다 —
 * 폴더를 나누지 않으면 어느 화면의 파일인지 알 수 없고, 한쪽을 지울 때 다른 쪽이
 * 조용히 깨진다.
 *
 * 자모(`make-hangul-tts.mjs`)와 파일을 나눈 것은 읽는 데이터와 속도가 달라서다.
 * 자모는 글자 하나라 아주 느리게(-25%) 읽어야 자음이 들리지만, 인사말은 문장이라
 * 그 속도면 늘어져서 오히려 따라 하기 어렵다.
 *
 * **이 스크립트는 video/ 안에 있어야 한다.** msedge-tts 가 video/node_modules 에
 * 설치돼 있어서, 밖에 두면 ERR_MODULE_NOT_FOUND 가 난다(cwd 와 무관하다).
 */
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { createWriteStream, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const APP_DIR = join(HERE, '..', '..');
const DATA = join(APP_DIR, 'src', 'data', 'greetings.ts');
const OUT_DIR = join(APP_DIR, 'public', 'tts', 'greetings');

function arg(name, fallback) {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
}

const voice = arg('voice', 'ko-KR-SunHiNeural');
const rate = arg('rate', '-20%');
const force = process.argv.includes('--force');

const src = readFileSync(DATA, 'utf8');
// 데이터 파일이라 형태가 일정하다: { korean: '안녕하세요', english: 'Hello', ... }
const list = [...new Set([...src.matchAll(/korean:\s*'([^']+)',\s*english:/g)].map((m) => m[1]))];

if (list.length === 0) throw new Error('인사말을 하나도 찾지 못했다 — 데이터 형태가 바뀌었나?');

mkdirSync(OUT_DIR, { recursive: true });

const format =
  OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3 ?? OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3;

let tts = null;
async function connect() {
  tts = new MsEdgeTTS();
  await tts.setMetadata(voice, format);
}
await connect();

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

console.log(`${list.length}개 대상 → public/tts/greetings/`);

let made = 0;
let skipped = 0;
const failed = [];

for (const text of list) {
  const result = await speak(text);
  if (result === 'made') made += 1;
  else if (result === 'skip') skipped += 1;
  else failed.push(text);
}

try {
  tts.close();
} catch {
  /* 이미 닫혔으면 무시 */
}

console.log('');
console.log(`생성 ${made} / 건너뜀 ${skipped} / 실패 ${failed.length}`);
if (failed.length) console.log(`실패: ${failed.join(', ')}`);
