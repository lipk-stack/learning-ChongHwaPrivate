import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock3, RotateCcw, ShieldCheck, Sparkles, Timer, Trophy, XCircle } from 'lucide-react';
import { getSubjectsByStage, lessonRefs } from '../data/curriculum';
import { useApp } from '../state/AppContext';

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
  const { progress, completeDiagnostic, setPersonalBest, openLesson } = useApp();
  const questions = useMemo(() => diagnosticQuestions(), []);
  const [mode, setMode] = useState<'intro' | 'running' | 'result'>('intro');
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

  if (mode === 'intro') {
    return (
      <div className="page practice-page">
        <section className="practice-hero">
          <div className="practice-hero-copy">
            <span className="practice-symbol"><ShieldCheck /></span>
            <p className="section-label">入学评估能力诊断</p>
            <h1>先找出最值得练的地方</h1>
            <p>十题覆盖华文、Bahasa Melayu、English、数学和科学。结果用来安排学习，不是预测录取成绩。</p>
            <div className="practice-facts"><span><Clock3 /> 约 12 分钟</span><span><Sparkles /> 10 道题</span><span><Trophy /> 可挑战个人最佳</span></div>
            <button className="button primary large" type="button" onClick={start}>{progress.diagnosticCompleted ? '重新挑战' : '开始诊断'} <ArrowRight /></button>
          </div>
          <div className="practice-score-preview">
            <div className="score-ring"><strong>{progress.diagnosticCompleted ? `${progress.diagnosticScore}%` : '—'}</strong><span>上次诊断</span></div>
            <p>{progress.diagnosticCompleted ? '再做一次可以观察进步；题目不代表校方正式范围。' : '第一次完成后，会自动产生优先学习计划。'}</p>
          </div>
        </section>

        <section className="competition-section">
          <div className="section-heading-row"><div><p className="section-label">个人竞赛</p><h2>打败昨天的自己</h2></div><Trophy /></div>
          <div className="competition-row"><span>个人最佳分</span><strong>{progress.personalBest > 0 ? progress.personalBest : '尚未挑战'}</strong><small>正确越多、完成越稳，分数越高</small></div>
        </section>
        <section className="practice-banks"><div className="section-heading-row"><div><p className="section-label">快速练习</p><h2>按科目进入题库</h2></div></div><div className="practice-bank-grid">{getSubjectsByStage('entrance').map((subject) => {
          const lesson = lessonRefs.find((entry) => entry.subject.id === subject.id)?.lesson;
          return <button key={subject.id} type="button" onClick={() => lesson && openLesson(lesson.id)}><span style={{ background: subject.accent }}>{subject.shortName}</span><strong>{subject.name}</strong><small>{subject.modules.flatMap((module) => module.lessons).length} 个能力任务</small><ArrowRight /></button>;
        })}</div></section>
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

