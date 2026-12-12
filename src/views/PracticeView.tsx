import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Gamepad2, RotateCcw, ShieldCheck, Sparkles, Timer, Trophy } from 'lucide-react';
import { SubjectMark, accentStyle } from '../components/AppShell';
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
      <div className="page narrow-page">
        <button className="back-link" type="button" onClick={() => setMode('intro')}><ArrowLeft aria-hidden="true" /> 回到练习</button>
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
      <div className="page narrow-page">
        <SprintGame game={game} onExit={() => setMode('intro')} onFinish={(score) => setPersonalBest(score)} />
      </div>
    );
  }

  if (mode === 'intro') {
    const bankSize = juniorSubjects.reduce((sum, entry) => sum + entry.pool.length, 0);
    return (
      <div className="page practice-page">
        <header className="page-header">
          <div>
            <p className="eyebrow">练习中心</p>
            <h1>每次 10 题，练到真正会做</h1>
            <p className="lead">题目按统考与 KSSM 中一课纲整理，每天都会加入新题。答错的题有解释，可以马上回看。</p>
            <div className="chip-row">
              <span className="chip"><BookOpen aria-hidden="true" /> 初一题库 {bankSize} 题</span>
              <span className="chip"><Sparkles aria-hidden="true" /> 每次随机 {SET_SIZE} 题</span>
              <span className="chip"><Gamepad2 aria-hidden="true" /> {games.length} 个限时游戏</span>
            </div>
          </div>
          {newest.day && newest.items.length ? (
            <div className="hero-action">
              <p className="muted small">最近更新：{formatDay(newest.day)}，新增 {newest.items.length} 题</p>
              <button className="button primary large" type="button" onClick={() => startSet(`今日新题 · ${formatDay(newest.day!)}`, newest.items)}>
                做 {formatDay(newest.day)} 的新题 <ArrowRight aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </header>

        <section className="section" aria-labelledby="bank-junior">
          <div className="section-head"><div><p className="eyebrow">按科目</p><h2 id="bank-junior">初一单元测验</h2></div></div>
          <div className="tile-grid">{juniorSubjects.map(({ subject, pool }) => (
            <button key={subject.id} className="tile" type="button" style={accentStyle(subject)} onClick={() => startSet(`${subject.name} · 单元测验`, pool)}>
              <SubjectMark subject={subject} />
              <span className="row-main"><strong>{subject.name}</strong><small>{pool.length} 题</small></span>
              <ArrowRight className="row-arrow" aria-hidden="true" />
            </button>
          ))}</div>
        </section>

        <section className="section" aria-labelledby="bank-games">
          <div className="section-head">
            <div><p className="eyebrow">限时挑战</p><h2 id="bank-games">游戏练习</h2></div>
            <span className="chip"><Trophy aria-hidden="true" /> 最佳分 {progress.personalBest > 0 ? progress.personalBest : '—'}</span>
          </div>
          <div className="tile-grid">{games.map((entry) => (
            <button key={entry.id} className="tile" type="button" onClick={() => { setGame(entry); setMode('game'); }}>
              <span className="tile-icon emoji" aria-hidden="true">{entry.icon}</span>
              <span className="row-main"><strong>{entry.title}</strong><small>{entry.rounds.length} 轮题 · 每轮 30 秒</small></span>
              <ArrowRight className="row-arrow" aria-hidden="true" />
            </button>
          ))}</div>
        </section>

        <section className="section" aria-labelledby="bank-bridge">
          <div className="section-head"><div><p className="eyebrow">小六衔接</p><h2 id="bank-bridge">小学底子复习题库</h2></div></div>
          <div className="tile-grid">
            {bridgeSubjects.map((subject) => (
              <button key={subject.id} className="tile" type="button" onClick={() => startSet(`小六衔接 · ${subject.title}`, subject.items)}>
                <span className="tile-icon emoji" aria-hidden="true">{subject.icon}</span>
                <span className="row-main"><strong>{subject.title}</strong><small>{subject.items.length} 题</small></span>
                <ArrowRight className="row-arrow" aria-hidden="true" />
              </button>
            ))}
            {bridgePassages.map((passage) => (
              <button key={passage.id} className="tile" type="button" onClick={() => startSet(passage.title, passage.items, true)}>
                <span className="tile-icon emoji" aria-hidden="true">{passage.icon}</span>
                <span className="row-main"><strong>{passage.title}</strong><small>阅读理解 · {passage.items.length} 题</small></span>
                <ArrowRight className="row-arrow" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>

        <section className="card diagnostic-card" aria-labelledby="bank-diagnostic">
          <span className="tile-icon"><ShieldCheck aria-hidden="true" /></span>
          <div className="row-main">
            <p className="eyebrow">小六能力诊断</p>
            <h2 id="bank-diagnostic">十题看看小学底子</h2>
            <small>上次诊断：{progress.diagnosticCompleted ? `${progress.diagnosticScore}%` : '尚未做过'}</small>
          </div>
          <button className="button secondary" type="button" onClick={start}>{progress.diagnosticCompleted ? '重新挑战' : '开始诊断'} <ArrowRight aria-hidden="true" /></button>
        </section>
      </div>
    );
  }

  if (mode === 'result') {
    const percent = Math.round((score / questions.length) * 100);
    return (
      <div className="page narrow-page">
        <section className="card result-card">
          <span className="result-icon"><Trophy aria-hidden="true" /></span>
          <p className="eyebrow">诊断完成</p>
          <h1>{score} / {questions.length}</h1>
          <p>{percent >= 80 ? '基础很稳。接下来重点练速度、表达和初一衔接。' : percent >= 60 ? '已经有不错的基础。优先补强错题对应能力。' : '这正是诊断的价值：现在我们知道该从哪里开始。'}</p>
          <ul className="row-list">{getSubjectsByStage('entrance').map((subject) => {
            const subjectQuestions = questions.filter((question) => question.subject.id === subject.id);
            const subjectScore = subjectQuestions.filter(({ check }) => answers[check.id] === check.answerId).length;
            return <li key={subject.id} className="list-row static"><SubjectMark subject={subject} size="sm" /><span className="row-main"><strong>{subject.name}</strong></span><strong>{subjectScore}/{subjectQuestions.length}</strong></li>;
          })}</ul>
          <div className="result-actions"><button className="button secondary" type="button" onClick={start}><RotateCcw aria-hidden="true" /> 再挑战</button><button className="button primary" type="button" onClick={() => setMode('intro')}>查看练习建议 <ArrowRight aria-hidden="true" /></button></div>
        </section>
      </div>
    );
  }

  return (
    <div className="page narrow-page">
      <section className="quiz" style={accentStyle(current.subject)}>
        <div className="quiz-head">
          <div className="quiz-head-row">
            <p className="eyebrow">{current.subject.name} · 第 {index + 1} / {questions.length} 题</p>
            <span className="timer"><Timer aria-hidden="true" /> {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</span>
          </div>
          <div className="quiz-progress" aria-hidden="true"><span style={{ width: `${((index + 1) / questions.length) * 100}%` }} /></div>
        </div>
        <p className="muted small">{current.lesson.title}</p>
        <h1 className="quiz-prompt">{current.check.prompt}</h1>
        <div className="choice-list">{current.check.choices.map((choice) => {
          const selected = answers[current.check.id] === choice.id;
          return (
            <button type="button" key={choice.id} className={selected ? 'choice selected' : 'choice'} aria-pressed={selected} onClick={() => setAnswers((currentAnswers) => ({ ...currentAnswers, [current.check.id]: choice.id }))}>
              <span className="choice-letter">{choice.id.toUpperCase()}</span>
              <span className="choice-text">{choice.text}</span>
              {selected ? <CheckCircle2 className="choice-icon" aria-hidden="true" /> : null}
            </button>
          );
        })}</div>
        <div className="quiz-actions">
          <span className="muted small">{answers[current.check.id] ? '已选择答案' : '选择最合适的一项'}</span>
          <button className="button primary" type="button" disabled={!answers[current.check.id]} onClick={next}>{index === questions.length - 1 ? '提交诊断' : '下一题'} <ArrowRight aria-hidden="true" /></button>
        </div>
      </section>
    </div>
  );
}
