import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Timer, Trophy, XCircle } from 'lucide-react';
import type { GameDefinition } from '../data/practice';
import { shuffled } from './QuizRunner';

const ROUND_SECONDS = 30;
const ROUNDS_PER_GAME = 6;

interface SprintGameProps {
  game: GameDefinition;
  onExit: () => void;
  onFinish?: (score: number, total: number) => void;
}

export function SprintGame({ game, onExit, onFinish }: SprintGameProps) {
  const [seed, setSeed] = useState(0);
  const rounds = useMemo(
    () => shuffled(game.rounds).slice(0, ROUNDS_PER_GAME).map((round) => ({ ...round, options: shuffled([round.answer, ...round.wrongs]) })),
    // seed forces a new set on replay
    [game, seed],
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [left, setLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const round = rounds[index];
  const timedOut = left === 0 && picked === null;
  const revealed = picked !== null || timedOut;

  useEffect(() => {
    if (done || revealed) return;
    const timer = window.setInterval(() => setLeft((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [done, revealed, index]);

  const pick = (option: string) => {
    if (revealed) return;
    setPicked(option);
    if (option === round.answer) setScore((value) => value + 10 + left);
  };

  const next = () => {
    if (index + 1 < rounds.length) {
      setIndex(index + 1);
      setPicked(null);
      setLeft(ROUND_SECONDS);
      return;
    }
    setDone(true);
    onFinish?.(score, rounds.length * (10 + ROUND_SECONDS));
  };

  const restart = () => {
    setSeed((value) => value + 1);
    setIndex(0);
    setPicked(null);
    setLeft(ROUND_SECONDS);
    setScore(0);
    setDone(false);
  };

  if (done) {
    return (
      <section className="card result-card">
        <span className="result-icon"><Trophy aria-hidden="true" /></span>
        <p className="eyebrow">{game.title}</p>
        <h1>{score} 分</h1>
        <p>答得越快，分数越高。再玩一次会换一组题。</p>
        <div className="result-actions">
          <button className="button secondary" type="button" onClick={onExit}><ArrowLeft aria-hidden="true" /> 回到练习</button>
          <button className="button primary" type="button" onClick={restart}><RotateCcw aria-hidden="true" /> 再玩一次</button>
        </div>
      </section>
    );
  }

  return (
    <section className="quiz sprint">
      <div className="quiz-head">
        <div className="quiz-head-row">
          <p className="eyebrow"><span aria-hidden="true">{game.icon}</span> {game.title} · 第 {index + 1} / {rounds.length} 轮 · {score} 分</p>
          <span className={left <= 5 ? 'timer urgent' : 'timer'}><Timer aria-hidden="true" /> {left}s</span>
        </div>
        <div className="quiz-progress timer-bar" aria-hidden="true"><span style={{ width: `${(left / ROUND_SECONDS) * 100}%` }} /></div>
      </div>
      {index === 0 && !revealed ? <p className="muted">{game.howto}</p> : null}
      <h1 className="quiz-prompt">{round.prompt}</h1>
      {round.chips?.length ? <div className="chip-row">{round.chips.map((chip, position) => <span className="chip chip-big" key={`${chip}-${position}`}>{chip}</span>)}</div> : null}
      {round.hint && revealed ? <p className="callout-inline">{round.hint}</p> : null}
      <div className="choice-list">
        {round.options.map((option, position) => {
          const state = revealed && option === round.answer ? 'correct' : picked === option ? 'incorrect' : '';
          return (
            <button type="button" key={option} className={`choice ${state}`} onClick={() => pick(option)} disabled={revealed}>
              <span className="choice-letter">{String.fromCharCode(65 + position)}</span>
              <span className="choice-text">{option}</span>
              {revealed && option === round.answer ? <CheckCircle2 className="choice-icon" aria-hidden="true" /> : null}
              {picked === option && option !== round.answer ? <XCircle className="choice-icon" aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>
      <div className="quiz-actions">
        <span className="muted small" role="status">{!revealed ? '选一个答案' : timedOut ? '时间到了' : picked === round.answer ? '答对了' : '这题看一下正确答案'}</span>
        <div className="button-row">
          <button className="button ghost" type="button" onClick={onExit}>离开</button>
          <button className="button primary" type="button" disabled={!revealed} onClick={next}>{index + 1 < rounds.length ? '下一轮' : '看结果'}</button>
        </div>
      </div>
    </section>
  );
}
