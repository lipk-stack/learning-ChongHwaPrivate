import { useEffect, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, RotateCcw } from 'lucide-react';

/** One question in a quiz: multiple choice (choices + answerId) or fill-in (accept). */
export interface QuizItem {
  id: string;
  prompt: string;
  choices?: { id: string; text: string }[];
  answerId?: string;
  accept?: string[];
  explanation: string;
  points: number;
  context?: string;
}

export interface QuizResult {
  score: number;
  total: number;
  correct: number;
  answered: number;
  missed: QuizItem[];
}

function normalise(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, '').replace(/，/g, ',').replace(/。$/, '');
}

export function isCorrect(item: QuizItem, answer: string): boolean {
  if (item.accept?.length) return item.accept.some((accepted) => normalise(accepted) === normalise(answer));
  return answer === item.answerId;
}

interface QuizRunnerProps {
  items: QuizItem[];
  label?: string;
  onFinish: (result: QuizResult) => void;
  onRestart?: () => void;
}

export function QuizRunner({ items, label = '掌握检查', onFinish, onRestart }: QuizRunnerProps) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setIndex(0);
    setAnswer('');
    setChecked(false);
    setResults([]);
    setFinished(false);
  }, [items]);

  if (items.length === 0) return null;

  if (finished) {
    const correct = results.filter(Boolean).length;
    return (
      <section className="quiz quiz-summary">
        <p className="eyebrow">{label}</p>
        <h2>答对 {correct} / {items.length} 题</h2>
        <p>{correct === items.length ? '全部答对。这一课已经很稳。' : correct / items.length >= 0.7 ? '大部分掌握了，错的那几题会安排在复习里。' : '先回看重点和例子，再试一次会更稳。'}</p>
        {onRestart ? <button className="button secondary" type="button" onClick={onRestart}><RotateCcw aria-hidden="true" /> 换一组题再做</button> : null}
      </section>
    );
  }

  const item = items[index];
  const right = checked && isCorrect(item, answer);

  const check = () => {
    if (!answer) return;
    setChecked(true);
    setResults((current) => [...current, isCorrect(item, answer)]);
  };

  const next = () => {
    if (index + 1 < items.length) {
      setIndex(index + 1);
      setAnswer('');
      setChecked(false);
      return;
    }
    const outcomes = results;
    const score = items.reduce((sum, entry, position) => sum + (outcomes[position] ? entry.points : 0), 0);
    const total = items.reduce((sum, entry) => sum + entry.points, 0);
    setFinished(true);
    onFinish({
      score,
      total,
      correct: outcomes.filter(Boolean).length,
      answered: outcomes.length,
      missed: items.filter((_, position) => !outcomes[position]),
    });
  };

  return (
    <section className="quiz">
      <div className="quiz-head">
        <p className="eyebrow">{label} · 第 {index + 1} / {items.length} 题</p>
        <div className="quiz-progress" aria-hidden="true"><span style={{ width: `${((index + (checked ? 1 : 0)) / items.length) * 100}%` }} /></div>
      </div>
      {item.context ? <div className="quiz-context">{item.context}</div> : null}
      <h2 className="quiz-prompt">{item.prompt}</h2>
      {item.choices ? (
        <div className="choice-list">
          {item.choices.map((choice, position) => {
            const state = [
              answer === choice.id ? 'selected' : '',
              checked && choice.id === item.answerId ? 'correct' : '',
              checked && answer === choice.id && !right ? 'incorrect' : '',
            ].filter(Boolean).join(' ');
            return (
              <button
                type="button"
                key={choice.id}
                className={`choice ${state}`}
                aria-pressed={answer === choice.id}
                onClick={() => { if (!checked) setAnswer(choice.id); }}
              >
                <span className="choice-letter">{String.fromCharCode(65 + position)}</span>
                <span className="choice-text">{choice.text}</span>
                {checked && choice.id === item.answerId ? <Check className="choice-icon" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      ) : (
        <input
          className="text-input large"
          aria-label="你的答案"
          value={answer}
          disabled={checked}
          onChange={(event) => setAnswer(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter') check(); }}
          placeholder="输入答案"
        />
      )}
      {!checked ? (
        <div className="quiz-actions">
          <button className="button primary" type="button" disabled={!answer} onClick={check}>检查答案</button>
        </div>
      ) : (
        <div className={right ? 'feedback success' : 'feedback retry'} role="status">
          {right ? <CheckCircle2 aria-hidden="true" /> : <RotateCcw aria-hidden="true" />}
          <div>
            <strong>{right ? '答对了。' : item.accept?.length ? `正确答案：${item.accept[0]}` : '这题再看一下解释。'}</strong>
            <p>{item.explanation}</p>
          </div>
          <button className="button primary" type="button" onClick={next}>
            {index + 1 < items.length ? '下一题' : '看结果'} <ArrowRight aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}

/** Fisher–Yates shuffle using Math.random, for a fresh order on every attempt. */
export function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let position = result.length - 1; position > 0; position -= 1) {
    const swap = Math.floor(Math.random() * (position + 1));
    [result[position], result[swap]] = [result[swap], result[position]];
  }
  return result;
}
