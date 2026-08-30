/**
 * 인사말 학습 데이터.
 *
 * **퀴즈 어휘와 섞지 않는다.** `src/data/vocab/` 의 2,101 단어는 HRD Korea 표준교재에서
 * 온 것이고 About 화면에도 그렇게 밝혀 두었다. 교재에 없는 말을 거기에 넣으면 그
 * 표기가 거짓이 된다. 그런데 교재에는 인사말이 없다 — 전체 어휘에서 `안녕하세요`
 * `감사합니다` `죄송합니다` 를 찾으면 하나도 안 나온다.
 *
 * 그래서 별도 화면의 자체 콘텐츠로 둔다. 한글 자모 화면과 같은 구조다.
 *
 * 고른 기준은 **EPS 노동자가 첫 주에 실제로 쓰는 말**이다. 교과서 순서가 아니라
 * 상황별로 묶었고, 헷갈리기 쉬운 것에는 짧은 설명을 붙였다.
 */

export interface Greeting {
  korean: string;
  english: string;
  /** 누구에게 쓰는 말인지. 윗사람과 동료에게 다른 것만 적는다. */
  audience?: string;
  /** 틀리기 쉬운 것에만. 길면 읽지 않는다. */
  note?: string;
}

export interface GreetingGroup {
  id: string;
  title: string;
  korean: string;
  items: Greeting[];
}

export const GREETING_GROUPS: GreetingGroup[] = [
  {
    id: 'meeting',
    title: 'Meeting someone',
    korean: '만날 때',
    items: [
      { korean: '안녕하세요', english: 'Hello', audience: 'anyone' },
      {
        korean: '안녕하십니까',
        english: 'Hello',
        audience: 'your boss, older people',
        note: 'More formal than 안녕하세요. Safe with anyone senior to you.',
      },
      { korean: '처음 뵙겠습니다', english: 'Nice to meet you', audience: 'first time only' },
      {
        korean: '잘 부탁드립니다',
        english: 'I look forward to working with you',
        note: 'Said after introducing yourself. Very common on a first day.',
      },
    ],
  },
  {
    id: 'leaving',
    title: 'Saying goodbye',
    korean: '헤어질 때',
    items: [
      {
        korean: '안녕히 가세요',
        english: 'Goodbye',
        audience: 'to the person who is leaving',
        // 초급자가 가장 많이 틀리는 짝이라 둘을 붙여 놓고 설명한다.
        note: 'Use this when the other person walks away.',
      },
      {
        korean: '안녕히 계세요',
        english: 'Goodbye',
        audience: 'to the person who is staying',
        note: 'Use this when you are the one leaving.',
      },
      { korean: '내일 뵙겠습니다', english: 'See you tomorrow', audience: 'your boss, older people' },
      {
        korean: '먼저 가겠습니다',
        english: 'I am leaving first',
        note: 'Said when you finish before your colleagues do.',
      },
    ],
  },
  {
    id: 'thanks',
    title: 'Thanks and apology',
    korean: '감사와 사과',
    items: [
      { korean: '감사합니다', english: 'Thank you', audience: 'anyone' },
      { korean: '고맙습니다', english: 'Thank you', note: 'Slightly warmer than 감사합니다. Both are polite.' },
      { korean: '죄송합니다', english: 'I am sorry', audience: 'anyone' },
      { korean: '괜찮습니다', english: 'It is all right', note: 'Also used to refuse something politely.' },
    ],
  },
  {
    id: 'work',
    title: 'At work',
    korean: '직장에서',
    items: [
      {
        korean: '수고하셨습니다',
        english: 'Thank you for your work',
        audience: 'colleagues',
        // 윗사람에게 쓰는 것을 두고 말이 갈린다. 학습자가 판단할 문제가 아니므로
        // 안전한 대안을 함께 준다.
        note: 'Said at the end of a shift. With a boss, 감사합니다 or 안녕히 계세요 is safer.',
      },
      { korean: '알겠습니다', english: 'I understand', audience: 'answering an instruction' },
      { korean: '잠깐만요', english: 'Just a moment' },
      { korean: '도와주세요', english: 'Please help me' },
    ],
  },
  {
    id: 'unclear',
    title: 'When you do not understand',
    korean: '못 알아들었을 때',
    items: [
      {
        korean: '다시 한번 말씀해 주세요',
        english: 'Please say that again',
        // 안전 지시를 못 알아들은 채 넘어가는 것이 이 사람들에게 가장 위험하다.
        note: 'Never guess a safety instruction. Ask again.',
      },
      { korean: '천천히 말해 주세요', english: 'Please speak slowly' },
      { korean: '잘 모르겠습니다', english: 'I am not sure' },
      { korean: '한국말을 잘 못해요', english: 'I do not speak Korean well' },
    ],
  },
];

/** 발음 파일을 만들어야 하는 문장 전부. TTS 생성 스크립트가 이 목록을 읽는다. */
export function allGreetings(): string[] {
  return GREETING_GROUPS.flatMap((g) => g.items.map((i) => i.korean));
}
