import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock3, Gamepad2, RotateCcw, ShieldCheck, Sparkles, Timer, Trophy, XCircle } from 'lucide-react';
import { getSubjectsByStage } from '../data/curriculum';
import { bridgePassages, bridgeSubjects, games, juniorQuestionPool, newestQuestions, type GameDefinition } from '../data/practice';
import { QuizRunner, shuffled, type QuizItem } from '../components/QuizRunner';
import { SprintGame } from '../components/SprintGame';
import { useApp } from '../state/AppContext';

const SET_SIZE = 10;

interface PracticeSet {
  title: string;
  items: QuizItem[];
}

function formatDay(day: string): string {
  const [, month, date] = day.split('-');
  return `${Number(month)} 月 ${Number(date)} 日`;
}

function diagnosticQuestions() {
  return getSubjectsByStage('entrance').flatMap((subject) =>
    subject.modules.flatMap((module) => module.lessons).slice(0, 2).map((lesson) => ({
      subject,
      lesson,
      check: lesson.checks[0],
    })),
  );
}

export function PracticeView() {
  const { progress, completeDiagnostic, setPersonalBest } = useApp();
  const questions = useMemo(() => diagnosticQuestions(), []);
  const [mode, setMode] = useState<'intro' | 'running' | 'result' | 'set' | 'game'>('intro');
  const [practiceSet, setPracticeSet] = useState<PracticeSet | null>(null);
  const [game, setGame] = useState<GameDefinition | null>(null);
  const juniorSubjects = useMemo(
    () => getSubjectsByStage('junior-one').map((subject) => ({ subject, pool: juniorQuestionPool(subject.id) })).filter((entry) => entry.pool.length > 0),
    [],
  );
  const newest = useMemo(() => newestQuestions(), []);

  const startSet = (title: string, pool: QuizItem[], keepOrder = false) => {
    const picked = (keepOrder ? pool : shuffled(pool).slice(0, SET_SIZE)).map((item) => (item.choices ? { ...item, choices: shuffled(item.choices) } : item));
    setPracticeSet({ title, items: picked });
    setMode('set');
  };
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (mode !== 'running') return;
    const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [mode, startedAt]);

  const score = questions.filter(({ check }) => answers[check.id] === check.answerId).length;
  const current = questions[index];

  const start = () => {
    setIndex(0);
    setAnswers({});
    setElapsed(0);
    setStartedAt(Date.now());
    setMode('running');
  };

  const next = () => {
    if (index < questions.length - 1) setIndex(index + 1);
    else {
      const finalScore = questions.filter(({ check }) => answers[check.id] === check.answerId).length;
      completeDiagnostic(finalScore, questions.length);
      setPersonalBest(finalScore * 100 - elapsed);
      setMode('result');
    }
  };

  if (mode === 'set' && practiceSet) {
    return (
      <div className="page quiz-page practice-set-page">
        <button className="back-link" type="button" onClick={() => setMode('intro')}><ArrowLeft /> 回到练习</button>
        <QuizRunner
          items={practiceSet.items}
          label={practiceSet.title}
          onFinish={() => undefined}
          onRestart={() => startSet(practiceSet.title, practiceSet.items)}
        />
      </div>
    );
  }

  if (mode === 'game' && game) {
    return (
      <div className="page quiz-page">
        <SprintGame game={game} onExit={() => setMode('intro')} onFinish={(score) => setPersonalBest(score)} />
      </div>
    );
  }

  if (mode === 'intro') {
    return (
      <div className="page practice-page">
        <section className="practice-hero">
          <div className="practice-hero-copy">
            <span className="practice-symbol"><BookOpen /></span>
            <p className="section-label">初一单元测验</p>
            <h1>每次 10 题，练到真正会做</h1>
            <p>题目按统考与 KSSM 中一课纲整理，每天都会加入新题。答错的题有解释，可以马上回看。</p>
            <div className="practice-facts"><span><Clock3 /> 约 10 分钟</span><span><Sparkles /> 每次随机 {SET_SIZE} 题</span><span><Gamepad2 /> {games.length} 个限时游戏</span></div>
            {newest.day && newest.items.length ? (
              <button className="button primary large" type="button" onClick={() => startSet(`今日新题 · ${formatDay(newest.day!)}`, newest.items)}>
                做 {formatDay(newest.day)} 的新题 <ArrowRight />
              </button>
            ) : null}
          </div>
          <div className="practice-score-preview">
            <div className="score-ring"><strong>{juniorSubjects.reduce((sum, entry) => sum + entry.pool.length, 0)}</strong><span>初一题库</span></div>
            <p>{newest.day ? `最近一次更新：${formatDay(newest.day)}，新增 ${newest.items.length} 题。` : '新题会每天加入。'}</p>
          </div>
        </section>

        <section className="practice-banks">
          <div className="section-heading-row"><div><p className="section-label">按科目</p><h2>初一单元测验</h2></div></div>
          <div className="practice-bank-grid">{juniorSubjects.map(({ subject, pool }) => (
            <button key={subject.id} type="button" onClick={() => startSet(`${subject.name} · 单元测验`, pool)}>
              <span style={{ background: subject.accent }}>{subject.shortName}</span>
              <strong>{subject.name}</strong>
              <small>{pool.length} 题</small>
              <ArrowRight />
            </button>
          ))}</div>
        </section>

        <section className="practice-banks">
          <div className="section-heading-row"><div><p className="section-label">限时挑战</p><h2>游戏练习</h2></div><Gamepad2 /></div>
          <div className="practice-bank-grid">{games.map((entry) => (
            <button key={entry.id} type="button" onClick={() => { setGame(entry); setMode('game'); }}>
              <span className="game-icon">{entry.icon}</span>
              <strong>{entry.title}</strong>
              <small>{entry.rounds.length} 轮题 · 每轮 30 秒</small>
              <ArrowRight />
            </button>
          ))}</div>
          <div className="competition-row"><span>游戏最佳分</span><strong>{progress.personalBest > 0 ? progress.personalBest : '尚未挑战'}</strong><small>答得越快，分数越高</small></div>
        </section>

        <section className="practice-banks">
          <div className="section-heading-row"><div><p className="section-label">小六衔接</p><h2>小学底子复习题库</h2></div></div>
          <div className="practice-bank-grid">
            {bridgeSubjects.map((subject) => (
              <button key={subject.id} type="button" onClick={() => startSet(`小六衔接 · ${subject.title}`, subject.items)}>
                <span className="game-icon">{subject.icon}</span>
                <strong>{subject.title}</strong>
                <small>{subject.items.length} 题</small>
                <ArrowRight />
              </button>
            ))}
            {bridgePassages.map((passage) => (
              <button key={passage.id} type="button" onClick={() => startSet(passage.title, passage.items, true)}>
                <span className="game-icon">{passage.icon}</span>
                <strong>{passage.title}</strong>
                <small>阅读理解 · {passage.items.length} 题</small>
                <ArrowRight />
              </button>
            ))}
          </div>
        </section>

        <section className="competition-section">
          <div className="section-heading-row"><div><p className="section-label">小六能力诊断</p><h2>十题看看小学底子</h2></div><ShieldCheck /></div>
          <div className="competition-row">
            <span>上次诊断</span>
            <strong>{progress.diagnosticCompleted ? `${progress.diagnosticScore}%` : '尚未做过'}</strong>
            <button className="button secondary" type="button" onClick={start}>{progress.diagnosticCompleted ? '重新挑战' : '开始诊断'} <ArrowRight /></button>
          </div>
        </section>
      </div>
    );
  }

  if (mode === 'result') {
    const percent = Math.round((score / questions.length) * 100);
    return (
      <div className="page result-page">
        <section className="result-panel">
          <span className="result-icon"><Trophy /></span><p className="section-label">诊断完成</p><h1>{score} / {questions.length}</h1><p>{percent >= 80 ? '基础很稳。接下来重点练速度、表达和初一衔接。' : percent >= 60 ? '已经有不错的基础。优先补强错题对应能力。' : '这正是诊断的价值：现在我们知道该从哪里开始。'}</p>
          <div className="result-subjects">{getSubjectsByStage('entrance').map((subject) => {
            const subjectQuestions = questions.filter((question) => question.subject.id === subject.id);
            const subjectScore = subjectQuestions.filter(({ check }) => answers[check.id] === check.answerId).length;
            return <div key={subject.id}><span style={{ background: subject.accent }}>{subject.shortName}</span><strong>{subject.name}</strong><em>{subjectScore}/{subjectQuestions.length}</em></div>;
          })}</div>
          <div className="result-actions"><button className="button secondary" type="button" onClick={start}><RotateCcw /> 再挑战</button><button className="button primary" type="button" onClick={() => setMode('intro')}>查看练习建议 <ArrowRight /></button></div>
        </section>
      </div>
    );
  }

  return (
    <div className="page quiz-page">
      <header className="quiz-header"><div><span>{current.subject.name}</span><strong>第 {index + 1} / {questions.length} 题</strong></div><div className="quiz-timer"><Timer /> {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</div></header>
      <div className="quiz-progress"><span style={{ width: `${((index + 1) / questions.length) * 100}%` }} /></div>
      <section className="quiz-card" style={{ '--subject-accent': current.subject.accent } as React.CSSProperties}>
        <span className="quiz-subject-mark" style={{ background: current.subject.accent }}>{current.subject.shortName}</span>
        <p className="section-label">{current.lesson.title}</p>
        <h1>{current.check.prompt}</h1>
        <div className="quiz-choices">{current.check.choices.map((choice) => {
          const selected = answers[current.check.id] === choice.id;
          return <button type="button" key={choice.id} className={selected ? 'selected' : ''} onClick={() => setAnswers((currentAnswers) => ({ ...currentAnswers, [current.check.id]: choice.id }))}><span>{choice.id.toUpperCase()}</span><p>{choice.text}</p>{selected ? <CheckCircle2 /> : null}</button>;
        })}</div>
        <div className="quiz-footer"><span>{answers[current.check.id] ? <><CheckCircle2 /> 已选择答案</> : <><XCircle /> 选择最合适的一项</>}</span><button className="button primary" type="button" disabled={!answers[current.check.id]} onClick={next}>{index === questions.length - 1 ? '提交诊断' : '下一题'} <ArrowRight /></button></div>
      </section>
    </div>
  );
}

