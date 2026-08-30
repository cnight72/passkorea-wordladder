import React, { useState } from 'react';
import { GREETING_GROUPS } from '../data/greetings';
import { playGreeting } from '../lib/speech';

interface GreetingsLessonProps {
  onBack: () => void;
}

/**
 * 인사말 학습.
 *
 * 어휘 퀴즈에는 인사말이 없다 — 출처인 HRD Korea 표준교재에 실려 있지 않다. 그런데
 * 인사말은 EPS 노동자가 한국에 와서 **첫날 필요한 말**이다. 그래서 퀴즈와 분리된
 * 자체 콘텐츠로 만들었다.
 *
 * 자모 화면과 마찬가지로 퀴즈가 아니다. 점수도 정답도 없고, 듣고 따라 하는 것까지만
 * 한다. 인사말은 뜻을 고르는 문제로 만들 수 있지만(`감사합니다` = Thank you), 그렇게
 * 하면 **말할 줄 아는가**가 아니라 **뜻을 아는가**를 묻게 된다. 이 사람들에게 필요한
 * 것은 앞쪽이다.
 */
const GreetingsLesson: React.FC<GreetingsLessonProps> = ({ onBack }) => {
  // 눌렀는지 알 수 없으면 버튼이 고장 났다고 판단한다. 소리가 막힌 환경에서도
  // 반응이 보여야 한다.
  const [lastPlayed, setLastPlayed] = useState<string | null>(null);

  const play = (text: string) => {
    setLastPlayed(text);
    playGreeting(text);
  };

  return (
    <div className="min-h-full bg-gradient-to-b from-slate-50 to-white">
      <div className="bg-slate-800 text-white py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold mb-1">Basic Greetings</h1>
          <p className="text-slate-300 text-sm">인사말 — tap a phrase to hear it</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
          <p className="text-sm text-blue-900">
            🔊 Tap a phrase to hear it. Say it out loud after the sound.
            <span className="block text-xs text-blue-700">
              눌러서 듣고, 소리 내어 따라 해 보세요.
            </span>
          </p>
        </div>

        {GREETING_GROUPS.map((group) => (
          <section key={group.id} className="bg-white rounded-lg shadow p-5">
            <h2 className="font-bold text-gray-800 mb-1">{group.title}</h2>
            <p className="text-xs text-gray-500 mb-3">{group.korean}</p>

            <div className="space-y-2">
              {group.items.map((item) => (
                <button
                  key={item.korean}
                  onClick={() => play(item.korean)}
                  className={`w-full text-left rounded-lg border-2 px-4 py-3 transition ${
                    lastPlayed === item.korean
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-lg font-bold text-gray-800 break-keep">{item.korean}</p>
                      <p className="text-sm text-gray-600">{item.english}</p>
                      {item.audience && (
                        <p className="text-xs text-blue-600 mt-0.5">→ {item.audience}</p>
                      )}
                      {item.note && <p className="text-xs text-gray-400 mt-1">{item.note}</p>}
                    </div>
                    <span className="text-lg leading-none shrink-0 text-blue-500">🔊</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}

        <section className="bg-amber-50 border-2 border-amber-300 rounded-lg p-5">
          <h2 className="font-bold text-amber-900 mb-1">These are not in the quiz</h2>
          <p className="text-xs text-amber-800 mb-3">퀴즈에는 나오지 않습니다</p>
          <p className="text-sm text-gray-800">
            The word quiz is built from the official EPS-TOPIK textbook, which does not
            include greetings. These phrases were written for this page, so you will not
            meet them in the quiz.
          </p>
          <p className="text-xs text-gray-600 mt-2">
            어휘 퀴즈는 EPS-TOPIK 표준교재에서 만든 것이라 인사말이 들어 있지 않습니다.
            이 문장들은 이 화면을 위해 따로 쓴 것입니다.
          </p>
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

export default GreetingsLesson;
