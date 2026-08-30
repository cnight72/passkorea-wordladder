/**
 * 쇼츠·틱톡 설명란에서 특정 문항으로 바로 들어오게 하는 링크 규칙.
 *
 *   ?q=vocab:안전모        어휘 한 문항
 *   ?q=exam:machinery-12   직무 한 문항
 *   ?theme=safety          해당 주제로 어휘 퀴즈 시작
 *   ?units=5,6             해당 단원으로 어휘 퀴즈 시작
 *   ?industry=machinery    해당 업종으로 직무 퀴즈 시작
 *   ?lesson=hangul         한글 자모 학습 화면
 *
 * `units` 는 주제보다 좁게 보낼 때 쓴다. 주제는 10개뿐이고 하나가 최대 12개 단원을
 * 묶어서, 마케팅 사이트의 잘게 나뉜 레슨(`교통`, `날짜와 시간`)을 주제로 보내면
 * 엉뚱한 단어가 나온다.
 *
 * `lesson` 은 마케팅 사이트(pass-korea.com)의 레슨 카드에서 들어오는 자리다.
 * 어휘 퀴즈로 보낼 수 없는 항목이라 별도 화면이 필요했다 — 자모를 모르는
 * 사람에게 4지선다를 내밀면 찍기밖에 안 된다.
 */
export type DeepLink =
  | { kind: 'vocabWord'; word: string }
  | { kind: 'examQuestion'; id: string }
  | { kind: 'vocabTheme'; theme: string }
  | { kind: 'vocabUnits'; units: number[]; sections: string[] }
  | { kind: 'examIndustry'; industry: string }
  | { kind: 'lesson'; lesson: LessonId };

/** 어휘 퀴즈로 보낼 수 없어 자체 화면을 둔 것들 */
export type LessonId = 'hangul' | 'greetings';
const LESSONS: LessonId[] = ['hangul', 'greetings'];

export function parseDeepLink(search: string): DeepLink | null {
  const params = new URLSearchParams(search);

  const q = params.get('q');
  if (q) {
    const [kind, ...rest] = q.split(':');
    const value = rest.join(':').trim();
    if (!value) return null;
    if (kind === 'vocab') return { kind: 'vocabWord', word: value };
    if (kind === 'exam') return { kind: 'examQuestion', id: value };
    return null;
  }

  // 모르는 값으로 들어오면 빈 화면을 보여주는 대신 링크가 없는 것으로 치고
  // 평소대로 퀴즈를 낸다.
  const lesson = params.get('lesson');
  if (lesson && (LESSONS as string[]).includes(lesson)) {
    return { kind: 'lesson', lesson: lesson as LessonId };
  }

  // `5,6` 은 단원, `9-2` 는 소단원. 한 파라미터에 섞어 쓸 수 있다 —
  // 보내는 쪽은 "이 범위"라고만 생각하면 되고, 얼마나 좁힐지는 값의 모양으로 정해진다.
  // 알아볼 수 없는 값은 버리고, 남는 것이 없으면 링크가 없는 것으로 쳐서 평소대로 낸다.
  const unitsParam = params.get('units');
  if (unitsParam) {
    const units: number[] = [];
    const sections: string[] = [];
    for (const raw of unitsParam.split(',')) {
      const token = raw.trim();
      if (/^\d+$/.test(token)) {
        const n = Number(token);
        if (n >= 1 && n <= 60) units.push(n);
      } else if (/^\d+-\d+$/.test(token)) {
        const n = Number(token.split('-')[0]);
        if (n >= 1 && n <= 60) sections.push(token);
      }
    }
    if (units.length > 0 || sections.length > 0) return { kind: 'vocabUnits', units, sections };
  }

  const theme = params.get('theme');
  if (theme) return { kind: 'vocabTheme', theme };

  const industry = params.get('industry');
  if (industry) return { kind: 'examIndustry', industry };

  return null;
}

/** 쇼츠 설명란에 넣을 링크를 만든다. */
export function buildShareUrl(link: DeepLink, origin = window.location.origin): string {
  const url = new URL(origin);

  switch (link.kind) {
    case 'vocabWord':
      url.searchParams.set('q', `vocab:${link.word}`);
      break;
    case 'examQuestion':
      url.searchParams.set('q', `exam:${link.id}`);
      break;
    case 'vocabTheme':
      url.searchParams.set('theme', link.theme);
      break;
    case 'vocabUnits':
      url.searchParams.set('units', [...link.units, ...link.sections].join(','));
      break;
    case 'examIndustry':
      url.searchParams.set('industry', link.industry);
      break;
    case 'lesson':
      url.searchParams.set('lesson', link.lesson);
      break;
  }

  return url.toString();
}

/**
 * 링크로 들어온 뒤 주소창을 정리한다.
 * 사용자가 새로고침했을 때 같은 문항으로 되돌아가지 않도록.
 */
export function clearDeepLink(): void {
  if (typeof window === 'undefined') return;
  window.history.replaceState(null, '', window.location.pathname);
}
