import type { Section, Theme, VocabEntry } from './types';
import { THEMES, unitOf } from './types';
import { SECTIONS, THEME_WORD_COUNTS, TOTAL_WORDS } from './summary';

export type { Section, Theme, VocabEntry };
export { THEMES, unitOf, SECTIONS, TOTAL_WORDS };

/** 어휘 본문은 용량이 커서 퀴즈를 시작할 때 내려받는다. */
const loaders = [
  () => import('./units01-10'),
  () => import('./units11-20'),
  () => import('./units21-30'),
  () => import('./units31-40'),
  () => import('./units41-50'),
  () => import('./units51-60'),
];

let cache: VocabEntry[] | null = null;

export async function loadVocab(): Promise<VocabEntry[]> {
  if (!cache) {
    const mods = await Promise.all(loaders.map((load) => load()));
    cache = mods.flatMap((m) => m.default);
  }
  return cache;
}

const SECTION_MAP = new Map(SECTIONS.map((s) => [s.id, s]));

export function getSection(id: string): Section | undefined {
  return SECTION_MAP.get(id);
}

const THEME_OF_UNIT = new Map<number, Theme>();
for (const theme of THEMES) {
  for (const unit of theme.units) THEME_OF_UNIT.set(unit, theme);
}

export function themeOfSection(sectionId: string): Theme | undefined {
  return THEME_OF_UNIT.get(unitOf(sectionId));
}

export type ThemeId = string;

function filterByTheme(all: VocabEntry[], themeId: ThemeId | 'all'): VocabEntry[] {
  if (themeId === 'all') return all;
  return all.filter((e) => themeOfSection(e.section)?.id === themeId);
}

/**
 * 퀴즈를 낼 범위.
 *
 * 주제는 10개뿐이고 하나가 최대 12개 단원을 묶는다. 마케팅 사이트의 레슨은 그보다
 * 잘게 나뉘어 있어서(`날짜와 시간`, `교통`) 주제로 보내면 엉뚱한 단어가 나온다 —
 * `기초 생활`(1~10과)로 보낸 `인사` 레슨에서 날짜 문제가 나온 적이 있다.
 *
 * 단원(`12`)과 소단원(`9-2`)을 함께 받는다. 단원도 넓을 때가 있어서다 — 9과는
 * 앞쪽이 음식이고 숫자는 `9-2` 에만 있다. `숫자 세기` 레슨을 9과로 보내면 절반이
 * 비빔밥·라면으로 나온다. 둘 중 하나라도 걸리면 포함한다.
 */
export type VocabScope =
  | { kind: 'theme'; theme: ThemeId | 'all' }
  | { kind: 'units'; units: number[]; sections: string[] };

/**
 * 범위를 문자열(주제)로도, 객체로도 받는다.
 *
 * 문자열을 남겨 둔 것은 영상 파이프라인(`video/scripts/build-queue.ts`)이 이 함수를
 * 그대로 쓰기 때문이다. 앱과 같은 함수로 문항을 만드는 것이 그 구조의 핵심이라
 * 시그니처를 깨지 않는다.
 */
function filterByScope(all: VocabEntry[], scope: ThemeId | 'all' | VocabScope): VocabEntry[] {
  if (typeof scope === 'string') return filterByTheme(all, scope);
  if (scope.kind === 'units') {
    const units = new Set(scope.units);
    const sections = new Set(scope.sections);
    return all.filter((e) => sections.has(e.section) || units.has(unitOf(e.section)));
  }
  return filterByTheme(all, scope.theme);
}

/** 어휘가 실제로 들어 있는 주제만 (교재 1권은 아직 미입력) */
export const AVAILABLE_THEMES: Array<Theme & { count: number }> = THEMES.map((t) => ({
  ...t,
  count: THEME_WORD_COUNTS[t.id] ?? 0,
})).filter((t) => t.count > 0);

export interface VocabQuestion {
  entry: VocabEntry;
  /** 영어 뜻 보기 4개 */
  choices: string[];
  /** choices 안에서 정답 위치 */
  answerIndex: number;
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * 사지선다 문제를 만든다.
 * 오답은 같은 소단원 → 같은 주제 → 전체 순으로 골라 변별력을 유지한다.
 * 표제어는 전 범위에서 유일하므로 한 단어에 정답이 둘일 일은 없다.
 */
/** 딥링크로 지목된 단어 한 개를 문제로 만든다. 없으면 null. */
export async function buildQuestionForWord(word: string): Promise<VocabQuestion | null> {
  const all = await loadVocab();
  const entry = all.find((e) => e.word === word);
  if (!entry) return null;

  const distractors = pickDistractors(all, entry);
  const choices = shuffle([entry.english, ...distractors]);
  return { entry, choices, answerIndex: choices.indexOf(entry.english) };
}

/** 오답은 같은 소단원 → 같은 주제 → 전체 순으로 골라 변별력을 유지한다. */
function pickDistractors(all: VocabEntry[], entry: VocabEntry): string[] {
  const themeOf = themeOfSection(entry.section)?.id;
  const sameSection = all.filter((e) => e.section === entry.section && e.english !== entry.english);
  const sameTheme = all.filter(
    (e) => themeOfSection(e.section)?.id === themeOf && e.section !== entry.section
  );
  const others = all.filter((e) => themeOfSection(e.section)?.id !== themeOf);

  return [...shuffle(sameSection), ...shuffle(sameTheme), ...shuffle(others)].reduce<string[]>(
    (acc, e) => {
      if (acc.length < 3 && e.english !== entry.english && !acc.includes(e.english)) {
        acc.push(e.english);
      }
      return acc;
    },
    []
  );
}

/**
 * 문제를 만든다. exclude에 담긴 단어는 제외해 이어서 풀 때 같은 문제가 다시 나오지 않게 한다.
 * 남은 단어가 없으면 빈 배열을 돌려주고, 호출하는 쪽이 처음부터 다시 돌린다.
 */
export async function buildVocabQuiz(
  count: number,
  scope: ThemeId | 'all' | VocabScope,
  exclude?: ReadonlySet<string>
): Promise<VocabQuestion[]> {
  const all = await loadVocab();
  const themed = filterByScope(all, scope);
  const pool = exclude?.size ? themed.filter((e) => !exclude.has(e.word)) : themed;
  const selected = shuffle(pool).slice(0, Math.min(count, pool.length));

  return selected.map((entry) => {
    const choices = shuffle([entry.english, ...pickDistractors(all, entry)]);
    return { entry, choices, answerIndex: choices.indexOf(entry.english) };
  });
}
