/**
 * 한글 자모 학습 데이터.
 *
 * 출처: 시모노세키한국교육원 정보자료실 「한글 자음 모음표, 자음 모음 쓰기 자료」
 * (교육부 산하 재외 한국교육원). 로마자 표기는 문화체육관광부 고시
 * 「국어의 로마자 표기법」을 따른다.
 *
 * **원본 PDF 를 그대로 올리지 않는다.** 자모·로마자·IPA·받침 규칙은 사실이자
 * 고시 내용이라 자유롭게 쓸 수 있지만, PDF 안쪽 정보가 게시 정보와 어긋나
 * (2013년 한컴오피스 작성, 작성자 `xnote` / 2022년 교육원 게시) 상위 저작권자를
 * 확정할 수 없다. 그래서 내용만 가져와 새로 구성했고, 화면에는 출처를 밝히고
 * 원문 게시글로 링크한다. 인쇄용 쓰기 연습지가 필요한 사람은 거기서 받는다.
 */

export interface Vowel {
  jamo: string;
  roman: string;
  ipa: string;
}

export interface Consonant {
  jamo: string;
  /** 초성으로 쓸 때의 로마자. `ㅇ` 은 소리가 없어 빈 문자열이다. */
  roman: string;
  ipa: string;
  /** 자모의 이름 (기역, 니은…) */
  name: string;
  nameRoman: string;
}

/** 기본 모음 10개. 표의 가로축이다. */
export const VOWELS: Vowel[] = [
  { jamo: 'ㅏ', roman: 'a', ipa: 'ɑ' },
  { jamo: 'ㅑ', roman: 'ya', ipa: 'jɑ' },
  { jamo: 'ㅓ', roman: 'eo', ipa: 'ʌ' },
  { jamo: 'ㅕ', roman: 'yeo', ipa: 'jʌ' },
  { jamo: 'ㅗ', roman: 'o', ipa: 'o' },
  { jamo: 'ㅛ', roman: 'yo', ipa: 'jo' },
  { jamo: 'ㅜ', roman: 'u', ipa: 'u' },
  { jamo: 'ㅠ', roman: 'yu', ipa: 'ju' },
  { jamo: 'ㅡ', roman: 'eu', ipa: 'ɨ' },
  { jamo: 'ㅣ', roman: 'i', ipa: 'i' },
];

/** 기본 자음 14개. 표의 세로축이다. */
export const CONSONANTS: Consonant[] = [
  { jamo: 'ㄱ', roman: 'g', ipa: 'k/g', name: '기역', nameRoman: 'giyeok' },
  { jamo: 'ㄴ', roman: 'n', ipa: 'n', name: '니은', nameRoman: 'nieun' },
  { jamo: 'ㄷ', roman: 'd', ipa: 't/d', name: '디귿', nameRoman: 'digeut' },
  { jamo: 'ㄹ', roman: 'r', ipa: 'l/ɼ', name: '리을', nameRoman: 'rieul' },
  { jamo: 'ㅁ', roman: 'm', ipa: 'm', name: '미음', nameRoman: 'mieum' },
  { jamo: 'ㅂ', roman: 'b', ipa: 'p/b', name: '비읍', nameRoman: 'bieup' },
  { jamo: 'ㅅ', roman: 's', ipa: 's/ɕ', name: '시옷', nameRoman: 'siot' },
  // 초성 자리에서는 소리가 없고, 받침으로 가면 [ŋ] 이 된다. 이 규칙이 학습자가
  // 가장 늦게 이해하는 것이라 표에서도 따로 짚어 준다.
  { jamo: 'ㅇ', roman: '', ipa: 'ŋ', name: '이응', nameRoman: 'ieung' },
  { jamo: 'ㅈ', roman: 'j', ipa: 'c/j', name: '지읒', nameRoman: 'jieut' },
  { jamo: 'ㅊ', roman: 'ch', ipa: 'cʰ', name: '치읓', nameRoman: 'chieut' },
  { jamo: 'ㅋ', roman: 'k', ipa: 'kʰ', name: '키읔', nameRoman: 'kieuk' },
  { jamo: 'ㅌ', roman: 't', ipa: 'tʰ', name: '티읕', nameRoman: 'tieut' },
  { jamo: 'ㅍ', roman: 'p', ipa: 'pʰ', name: '피읖', nameRoman: 'pieup' },
  { jamo: 'ㅎ', roman: 'h', ipa: 'h', name: '히읗', nameRoman: 'hieut' },
];

/** 쌍자음 5개 */
export const TENSE_CONSONANTS: Consonant[] = [
  { jamo: 'ㄲ', roman: 'kk', ipa: 'kʼ', name: '쌍기역', nameRoman: 'ssanggiyeok' },
  { jamo: 'ㄸ', roman: 'tt', ipa: 'tʼ', name: '쌍디귿', nameRoman: 'ssangdigeut' },
  { jamo: 'ㅃ', roman: 'pp', ipa: 'pʼ', name: '쌍비읍', nameRoman: 'ssangbieup' },
  { jamo: 'ㅆ', roman: 'ss', ipa: 'sʼ', name: '쌍시옷', nameRoman: 'ssangsiot' },
  { jamo: 'ㅉ', roman: 'jj', ipa: 'cʼ', name: '쌍지읒', nameRoman: 'ssangjieut' },
];

export interface ComplexVowel extends Vowel {
  /** 어떤 모음이 합쳐진 것인지. 외우지 않고 조립해서 읽게 하려는 것이다. */
  from: [string, string];
  /** 홀로 쓸 때의 글자 (ㅐ → 애). 소리를 들려줄 때 쓴다. */
  syllable: string;
}

/** 복합모음 11개 */
export const COMPLEX_VOWELS: ComplexVowel[] = [
  { jamo: 'ㅐ', roman: 'ae', ipa: 'ɛ', from: ['ㅏ', 'ㅣ'], syllable: '애' },
  { jamo: 'ㅔ', roman: 'e', ipa: 'e', from: ['ㅓ', 'ㅣ'], syllable: '에' },
  { jamo: 'ㅒ', roman: 'yae', ipa: 'jɛ', from: ['ㅑ', 'ㅣ'], syllable: '얘' },
  { jamo: 'ㅖ', roman: 'ye', ipa: 'je', from: ['ㅕ', 'ㅣ'], syllable: '예' },
  { jamo: 'ㅘ', roman: 'wa', ipa: 'wa', from: ['ㅗ', 'ㅏ'], syllable: '와' },
  { jamo: 'ㅙ', roman: 'wae', ipa: 'wɛ', from: ['ㅗ', 'ㅐ'], syllable: '왜' },
  { jamo: 'ㅚ', roman: 'oe', ipa: 'we', from: ['ㅗ', 'ㅣ'], syllable: '외' },
  { jamo: 'ㅝ', roman: 'wo', ipa: 'wʌ', from: ['ㅜ', 'ㅓ'], syllable: '워' },
  { jamo: 'ㅞ', roman: 'we', ipa: 'we', from: ['ㅜ', 'ㅔ'], syllable: '웨' },
  { jamo: 'ㅟ', roman: 'wi', ipa: 'y/wi', from: ['ㅜ', 'ㅣ'], syllable: '위' },
  { jamo: 'ㅢ', roman: 'ui', ipa: 'ɨi', from: ['ㅡ', 'ㅣ'], syllable: '의' },
];

export interface FinalRule {
  /** 이 소리로 나는 받침들 */
  jamo: string[];
  ipa: string;
  /** 실제로 그 소리가 나는 글자들. 눌러서 같은 소리임을 귀로 확인한다. */
  examples: string[];
}

/**
 * 받침 발음 규칙.
 *
 * **글자는 일곱 가지 소리로만 끝난다.** `낟·낫·낮·낯·낱·낳` 이 전부 같은 소리라는
 * 것이 초급자가 가장 많이 틀리는 지점이라, 설명 대신 나란히 들려준다.
 */
export const FINAL_RULES: FinalRule[] = [
  { jamo: ['ㄱ', 'ㅋ'], ipa: 'k̚', examples: ['악', '엌'] },
  { jamo: ['ㄴ'], ipa: 'n', examples: ['안'] },
  { jamo: ['ㄷ', 'ㅅ', 'ㅈ', 'ㅊ', 'ㅌ', 'ㅎ'], ipa: 't̚', examples: ['낟', '낫', '낮', '낯', '낱', '낳'] },
  { jamo: ['ㄹ'], ipa: 'l', examples: ['알'] },
  { jamo: ['ㅁ'], ipa: 'm', examples: ['암'] },
  { jamo: ['ㅂ', 'ㅍ'], ipa: 'p̚', examples: ['압', '앞'] },
  { jamo: ['ㅇ'], ipa: 'ŋ', examples: ['앙'] },
];

/** 유니코드 한글 음절 조합에 쓰는 초성 순서 (19개) */
const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
/** 같은 규칙의 중성 순서 (21개) */
const MEDIALS = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';

/**
 * 자음과 모음을 합쳐 글자를 만든다 (ㄱ + ㅏ → 가).
 *
 * 140칸을 손으로 적으면 오타가 섞이는데 눈으로는 잡히지 않는다. 유니코드
 * 한글 음절은 `0xAC00 + (초성 * 21 + 중성) * 28` 로 정확히 계산되므로 계산에 맡긴다.
 * (마지막 28 은 받침 자리로, 받침이 없으면 0 이다.)
 */
export function compose(consonant: string, vowel: string): string {
  const i = INITIALS.indexOf(consonant);
  const m = MEDIALS.indexOf(vowel);
  if (i < 0 || m < 0) return '';
  return String.fromCharCode(0xac00 + (i * 21 + m) * 28);
}

/** 표의 한 칸: 글자와 그 로마자 */
export function cellOf(consonant: Consonant, vowel: Vowel): { syllable: string; roman: string } {
  return { syllable: compose(consonant.jamo, vowel.jamo), roman: consonant.roman + vowel.roman };
}

/**
 * 모음 홀로는 소리를 낼 수 없으므로 `ㅇ` 을 붙인 글자를 돌려준다 (ㅏ → 아).
 * 자음 배열의 인덱스를 직접 쓰면 순서가 바뀔 때 조용히 엉뚱한 소리가 난다.
 */
export function vowelSyllable(vowel: Vowel): string {
  return compose('ㅇ', vowel.jamo);
}

/** 발음 파일을 만들어야 하는 글자 전부. TTS 생성 스크립트가 이 목록을 읽는다. */
export function allAudioSyllables(): string[] {
  const out = new Set<string>();
  for (const c of CONSONANTS) for (const v of VOWELS) out.add(compose(c.jamo, v.jamo));
  for (const c of CONSONANTS) out.add(c.name);
  for (const c of TENSE_CONSONANTS) out.add(c.name);
  for (const v of COMPLEX_VOWELS) out.add(v.syllable);
  for (const r of FINAL_RULES) for (const e of r.examples) out.add(e);
  return [...out];
}
