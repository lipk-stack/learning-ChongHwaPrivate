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
      <section className="result-panel sprint-result">
        <span className="result-icon"><Trophy /></span>
        <p className="section-label">{game.title}</p>
        <h1>{score} 分</h1>
        <p>答得越快，分数越高。再玩一次会换一组题。</p>
        <div className="result-actions">
          <button className="button secondary" type="button" onClick={onExit}><ArrowLeft /> 回到练习</button>
          <button className="button primary" type="button" onClick={restart}><RotateCcw /> 再玩一次</button>
        </div>
      </section>
    );
  }

  return (
    <section className="quiz-card sprint-card">
      <header className="quiz-header">
        <div><span>{game.icon} {game.title}</span><strong>第 {index + 1} / {rounds.length} 轮 · {score} 分</strong></div>
        <div className={left <= 5 ? 'quiz-timer urgent' : 'quiz-timer'}><Timer /> {left}s</div>
      </header>
      <div className="quiz-progress"><span style={{ width: `${(left / ROUND_SECONDS) * 100}%` }} /></div>
      {index === 0 && !revealed ? <p className="sprint-howto">{game.howto}</p> : null}
      <h1>{round.prompt}</h1>
      {round.chips?.length ? <div className="sprint-chips">{round.chips.map((chip, position) => <span key={`${chip}-${position}`}>{chip}</span>)}</div> : null}
      {round.hint && revealed ? <p className="sprint-hint">{round.hint}</p> : null}
      <div className="quiz-choices">
        {round.options.map((option, position) => {
          const state = revealed && option === round.answer ? 'correct' : picked === option ? 'incorrect' : '';
          return (
            <button type="button" key={option} className={state} onClick={() => pick(option)} disabled={revealed}>
              <span>{String.fromCharCode(65 + position)}</span><p>{option}</p>
              {revealed && option === round.answer ? <CheckCircle2 /> : null}
              {picked === option && option !== round.answer ? <XCircle /> : null}
            </button>
          );
        })}
      </div>
      <div className="quiz-footer">
        <span>{!revealed ? '选一个答案' : timedOut ? '时间到了' : picked === round.answer ? '答对了' : '这题看一下正确答案'}</span>
        <div className="sprint-actions">
          <button className="button ghost" type="button" onClick={onExit}>离开</button>
          <button className="button primary" type="button" disabled={!revealed} onClick={next}>{index + 1 < rounds.length ? '下一轮' : '看结果'}</button>
        </div>
      </div>
    </section>
  );
}
