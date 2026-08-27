import type { VocabEntry } from '../data/vocab';
import { hasAudio, playWord } from '../lib/speech';

interface SpeakButtonProps {
  entry: VocabEntry;
}

/**
 * 단어를 다시 들려주는 버튼.
 *
 * 문제가 바뀔 때 자동으로 한 번 읽어 주지만, **첫 문제는 브라우저가 자동 재생을
 * 막아 소리가 안 난다.** 이 버튼이 그 자리를 메운다. 발음을 못 알아들어 다시
 * 듣고 싶을 때도 쓴다.
 *
 * 발음 파일이 없는 단어(1~20과 밖)에는 아예 버튼을 그리지 않는다 —
 * 눌러도 아무 일 없는 버튼을 보여주는 것보다 낫다.
 */
const SpeakButton: React.FC<SpeakButtonProps> = ({ entry }) => {
  if (!hasAudio(entry)) return null;

  return (
    <button
      onClick={() => playWord(entry.word)}
      className="mt-3 inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 text-sm font-semibold transition"
      aria-label={`Listen to ${entry.word}`}
    >
      <span className="text-lg leading-none">🔊</span>
      Listen
      <span className="text-xs font-normal text-gray-400">듣기</span>
    </button>
  );
};

export default SpeakButton;
