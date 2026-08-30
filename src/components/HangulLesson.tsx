import React, { useState } from 'react';
import {
  COMPLEX_VOWELS,
  CONSONANTS,
  FINAL_RULES,
  TENSE_CONSONANTS,
  VOWELS,
  cellOf,
  vowelSyllable,
} from '../data/hangul';
import { playHangul } from '../lib/speech';

interface HangulLessonProps {
  onBack: () => void;
}

/**
 * 한글 자모 학습.
 *
 * 종이 발음표를 옮긴 것이 아니라 **눌러서 소리를 듣는 표**다. 그것이 이 화면을
 * 만든 이유다 — 자모 목록은 어디에나 있지만, 낯선 글자를 보고 소리를 확인할
 * 방법이 초급자에게는 없다.
 *
 * 이 화면은 퀴즈가 아니다. 점수도 정답도 없다. 자모를 모르는 사람에게 4지선다를
 * 내밀면 찍기밖에 안 되므로, 여기서는 듣고 익히는 것까지만 한다.
 */
const HangulLesson: React.FC<HangulLessonProps> = ({ onBack }) => {
  // 방금 누른 것을 잠깐 표시한다. 소리가 안 들리는 환경(무음 모드·자동재생 차단)에서
  // 눌리기는 했는지 알 수 없으면 사용자는 버튼이 고장 났다고 판단한다.
  const [lastPlayed, setLastPlayed] = useState<string | null>(null);
  // IPA 는 기본으로 접어 둔다. 초급 학습자 대부분에게는 로마자가 실질적이고,
  // 기호가 함께 보이면 표가 빽빽해 읽기 어려워진다.
  const [showIpa, setShowIpa] = useState(false);

  const play = (text: string) => {
    setLastPlayed(text);
    playHangul(text);
  };

  const isLast = (text: string) => lastPlayed === text;

  /** 자모 하나를 누르는 칩. 표 밖의 목록에서 쓴다. */
  const Chip = ({ jamo, roman, ipa, sound, sub }: { jamo: string; roman: string; ipa: string; sound: string; sub?: string }) => (
    <button
      onClick={() => play(sound)}
      className={`flex flex-col items-center justify-center rounded-lg border-2 px-2 py-2 min-w-[3.5rem] transition ${
        isLast(sound) ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-300'
      }`}
    >
      <span className="text-2xl font-bold text-gray-800 leading-none">{jamo}</span>
      <span className="text-xs text-blue-600 font-semibold mt-1">{roman}</span>
      {sub && <span className="text-[10px] text-gray-400 leading-tight">{sub}</span>}
      {showIpa && <span className="text-[10px] text-gray-400 leading-tight">[{ipa}]</span>}
    </button>
  );

  return (
    <div className="min-h-full bg-gradient-to-b from-slate-50 to-white">
      <div className="bg-slate-800 text-white py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold mb-1">Korean Alphabet</h1>
          <p className="text-slate-300 text-sm">한글 자음·모음 — tap any letter to hear it</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
          <p className="text-sm text-blue-900">
            🔊 Tap a letter to hear it
            <span className="block text-xs text-blue-700">눌러서 소리를 들어 보세요</span>
          </p>
          <button
            onClick={() => setShowIpa((v) => !v)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border-2 transition shrink-0 ${
              showIpa ? 'border-blue-500 bg-blue-500 text-white' : 'border-blue-300 text-blue-700'
            }`}
          >
            IPA {showIpa ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* 모음 */}
        <section className="bg-white rounded-lg shadow p-5">
          <h2 className="font-bold text-gray-800 mb-1">Vowels — 10</h2>
          <p className="text-xs text-gray-500 mb-3">기본 모음</p>
          <div className="flex flex-wrap gap-2">
            {VOWELS.map((v) => (
              // 모음 홀로는 소리를 못 내므로 `ㅇ` 을 붙인 글자로 들려준다 (ㅏ → 아).
              <Chip key={v.jamo} jamo={v.jamo} roman={v.roman} ipa={v.ipa} sound={vowelSyllable(v)} />
            ))}
          </div>
        </section>

        {/* 자음 */}
        <section className="bg-white rounded-lg shadow p-5">
          <h2 className="font-bold text-gray-800 mb-1">Consonants — 14</h2>
          <p className="text-xs text-gray-500 mb-3">기본 자음 · 이름을 읽어 줍니다</p>
          <div className="flex flex-wrap gap-2">
            {CONSONANTS.map((c) => (
              <Chip key={c.jamo} jamo={c.jamo} roman={c.nameRoman} ipa={c.ipa} sound={c.name} sub={c.name} />
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-3">
            <strong className="text-gray-700">ㅇ</strong> is silent at the start of a syllable, and
            sounds [ŋ] as a final.
            <span className="block">ㅇ은 첫소리에서는 소리가 없고, 받침으로 가면 [ŋ]이 됩니다.</span>
          </p>
        </section>

        {/* 140칸 발음표 */}
        <section className="bg-white rounded-lg shadow p-5">
          <h2 className="font-bold text-gray-800 mb-1">Syllable Chart — 140</h2>
          <p className="text-xs text-gray-500 mb-3">발음표 · 자음 14 × 모음 10</p>

          {/* 10칸이 폰 너비에 안 들어간다. 가로로 밀어서 보되 자음 열은 붙여 둔다. */}
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="border-separate border-spacing-1">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 bg-white" />
                  {VOWELS.map((v) => (
                    <th key={v.jamo} className="px-1 pb-1 text-center">
                      <span className="block text-sm font-bold text-gray-700">{v.jamo}</span>
                      <span className="block text-[10px] text-gray-400">{v.roman}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CONSONANTS.map((c) => (
                  <tr key={c.jamo}>
                    <th className="sticky left-0 z-10 bg-white pr-2 text-right align-middle">
                      <span className="block text-sm font-bold text-gray-700">{c.jamo}</span>
                      <span className="block text-[10px] text-gray-400">{c.roman || '—'}</span>
                    </th>
                    {VOWELS.map((v) => {
                      const { syllable, roman } = cellOf(c, v);
                      return (
                        <td key={v.jamo}>
                          <button
                            onClick={() => play(syllable)}
                            className={`w-11 h-11 rounded-md border-2 flex flex-col items-center justify-center transition ${
                              isLast(syllable)
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-100 bg-gray-50 hover:border-blue-300'
                            }`}
                          >
                            <span className="text-base font-bold text-gray-800 leading-none">{syllable}</span>
                            <span className="text-[9px] text-gray-400 leading-tight">{roman}</span>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mt-2">← swipe to see all 10 vowels · 옆으로 밀어 보세요</p>
        </section>

        {/* 쌍자음 */}
        <section className="bg-white rounded-lg shadow p-5">
          <h2 className="font-bold text-gray-800 mb-1">Tense Consonants — 5</h2>
          <p className="text-xs text-gray-500 mb-3">쌍자음 · 같은 자음을 두 번 씁니다</p>
          <div className="flex flex-wrap gap-2">
            {TENSE_CONSONANTS.map((c) => (
              <Chip key={c.jamo} jamo={c.jamo} roman={c.nameRoman} ipa={c.ipa} sound={c.name} sub={c.name} />
            ))}
          </div>
        </section>

        {/* 복합모음 */}
        <section className="bg-white rounded-lg shadow p-5">
          <h2 className="font-bold text-gray-800 mb-1">Combined Vowels — 11</h2>
          <p className="text-xs text-gray-500 mb-3">복합모음 · 두 모음을 합친 것입니다</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {COMPLEX_VOWELS.map((v) => (
              <button
                key={v.jamo}
                onClick={() => play(v.syllable)}
                className={`flex items-center gap-2 rounded-lg border-2 px-3 py-2 transition ${
                  isLast(v.syllable) ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-300'
                }`}
              >
                <span className="text-2xl font-bold text-gray-800 leading-none">{v.jamo}</span>
                <span className="text-left">
                  <span className="block text-xs font-semibold text-blue-600">{v.roman}</span>
                  {/* 외우는 대신 조립해서 읽게 한다 */}
                  <span className="block text-[10px] text-gray-400">
                    {v.from[0]} + {v.from[1]}
                    {showIpa && ` · [${v.ipa}]`}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 받침 */}
        <section className="bg-white rounded-lg shadow p-5">
          <h2 className="font-bold text-gray-800 mb-1">Final Consonants — 7 sounds</h2>
          <p className="text-xs text-gray-500 mb-3">받침 · 글자는 달라도 소리는 일곱 가지뿐입니다</p>

          <div className="space-y-2">
            {FINAL_RULES.map((r) => (
              <div key={r.ipa} className="flex items-center gap-3 border border-gray-200 rounded-lg px-3 py-2">
                <div className="shrink-0 w-24">
                  <span className="block text-sm font-bold text-gray-700">{r.jamo.join(' ')}</span>
                  <span className="block text-[10px] text-gray-400">[{r.ipa}]</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {r.examples.map((e) => (
                    <button
                      key={e}
                      onClick={() => play(e)}
                      className={`w-10 h-10 rounded-md border-2 text-base font-bold transition ${
                        isLast(e) ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-100 bg-gray-50 text-gray-800 hover:border-blue-300'
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-500 mt-3">
            낟 · 낫 · 낮 · 낯 · 낱 · 낳 all sound the same. Tap them and listen.
            <span className="block">여섯 글자의 소리가 같습니다. 눌러서 확인해 보세요.</span>
          </p>
        </section>

        {/* 출처 */}
        <section className="bg-white rounded-lg shadow p-5">
          <h2 className="font-bold text-gray-800 mb-1">Source</h2>
          <p className="text-xs text-gray-500 mb-3">자료 출처</p>
          <p className="text-sm text-gray-700">
            Letter tables and final-consonant rules follow the study sheet published by the
            Korean Education Center in Shimonoseki. Romanisation follows the official
            Revised Romanisation of Korean.
          </p>
          <p className="text-xs text-gray-600 mt-2">
            자모표와 받침 규칙은 시모노세키한국교육원 정보자료실의 학습 자료를 따랐습니다.
            로마자 표기는 문화체육관광부 고시 「국어의 로마자 표기법」입니다.
          </p>
          <a
            href="https://shimonoseki.kankoku.or.kr/bbs/board.php?bo_table=brd18&wr_id=45"
            target="_blank"
            rel="noreferrer"
            className="inline-block text-xs text-blue-600 underline mt-2"
          >
            원문 자료 — printable writing sheets (PDF)
          </a>
        </section>

        <button
          onClick={onBack}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition"
        >
          START THE QUIZ →
          <span className="block text-xs font-normal text-blue-100">퀴즈 풀러 가기</span>
        </button>
      </div>
    </div>
  );
};

export default HangulLesson;
