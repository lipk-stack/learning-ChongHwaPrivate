import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpenCheck, Check, CheckCircle2, CircleHelp, Clock3, Lightbulb, MessageCircleQuestion, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { getLesson } from '../data/curriculum';
import { useApp } from '../state/AppContext';
import { TutorDock } from '../components/TutorDock';

const steps = ['认识课题', '理解重点', '动手探索', '掌握检查', '总结'];

export function LessonView() {
  const { selectedLessonId, progress, completeLesson, setRoute, openLesson, tutorOpen, setTutorOpen } = useApp();
  const match = getLesson(selectedLessonId);
  const [step, setStep] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [balanceStep, setBalanceStep] = useState(0);

  useEffect(() => {
    setStep(0);
    setSelectedAnswer('');
    setShowFeedback(false);
    setBalanceStep(0);
  }, [selectedLessonId]);

  const nextLessonId = useMemo(() => {
    if (!match) return undefined;
    const lessons = match.subject.modules.flatMap((module) => module.lessons);
    const index = lessons.findIndex((lesson) => lesson.id === match.lesson.id);
    return lessons[index + 1]?.id;
  }, [match]);

  if (!match) return <div className="page empty-state"><CircleHelp /><h1>找不到这节课</h1><button className="button primary" type="button" onClick={() => setRoute('courses')}>回到课程</button></div>;

  const { subject, module, lesson } = match;
  const check = lesson.checks[0];
  const correct = selectedAnswer === check.answerId;
  const alreadyComplete = progress.completedLessonIds.includes(lesson.id);

  const goNext = () => {
    if (step < 4) setStep(step + 1);
    else if (nextLessonId) openLesson(nextLessonId);
    else setRoute('courses');
  };

  const finishCheck = () => {
    setShowFeedback(true);
    if (correct) completeLesson(lesson.id, check.points, check.points, lesson.minutes);
  };

  return (
    <div className="lesson-layout">
      <section className="lesson-canvas">
        <header className="lesson-header">
          <button className="back-link" type="button" onClick={() => setRoute('courses')}><ArrowLeft /> {subject.name} · {module.title}</button>
          <div className="lesson-header-actions">
            <span><Clock3 /> {lesson.minutes} 分钟</span>
            <button className="button tutor-trigger" type="button" onClick={() => setTutorOpen(!tutorOpen)}><MessageCircleQuestion /> 问老师</button>
          </div>
        </header>

        <div className="lesson-title-block">
          <span className="lesson-subject-dot" style={{ background: subject.accent }}>{subject.shortName}</span>
          <div><p>{subject.answerLanguage}</p><h1>{lesson.title}</h1><span>{lesson.subtitle}</span></div>
          {alreadyComplete ? <span className="completed-tag"><CheckCircle2 /> 已掌握</span> : null}
        </div>

        <div className="lesson-body">
          {step === 0 ? <LessonIntro lesson={lesson} /> : null}
          {step === 1 ? <LessonConcept lesson={lesson} /> : null}
          {step === 2 ? lesson.activity === 'balance' ? <BalanceLab value={balanceStep} setValue={setBalanceStep} /> : <Discovery lesson={lesson} /> : null}
          {step === 3 ? (
            <section className="knowledge-check">
              <p className="section-label">掌握检查</p>
              <h2>{check.prompt}</h2>
              <div className="choice-list">
                {check.choices.map((choice) => (
                  <button
                    type="button"
                    key={choice.id}
                    className={`${selectedAnswer === choice.id ? 'selected' : ''} ${showFeedback && choice.id === check.answerId ? 'correct' : ''} ${showFeedback && selectedAnswer === choice.id && !correct ? 'incorrect' : ''}`}
                    onClick={() => { if (!showFeedback) setSelectedAnswer(choice.id); }}
                  >
                    <span>{choice.id.toUpperCase()}</span>{choice.text}
                    {showFeedback && choice.id === check.answerId ? <Check /> : null}
                  </button>
                ))}
              </div>
              {!showFeedback ? <button className="button primary" type="button" disabled={!selectedAnswer} onClick={finishCheck}>检查答案</button> : (
                <div className={correct ? 'feedback success' : 'feedback retry'}>
                  {correct ? <CheckCircle2 /> : <RotateCcw />}
                  <div><strong>{correct ? '答对了。你抓到核心关系。' : '再想一步：先回到课程证据。'}</strong><p>{check.explanation}</p></div>
                  {!correct ? <button className="button secondary" type="button" onClick={() => { setSelectedAnswer(''); setShowFeedback(false); }}>再试一次</button> : null}
                </div>
              )}
            </section>
          ) : null}
          {step === 4 ? <LessonSummary lesson={lesson} alreadyComplete={alreadyComplete || correct} /> : null}
        </div>

        <footer className="lesson-footer">
          <button className="button ghost" type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>上一步</button>
          <div className="lesson-stepper" aria-label={`课程步骤 ${step + 1}/${steps.length}`}>
            {steps.map((label, index) => <button key={label} type="button" className={index === step ? 'active' : index < step ? 'done' : ''} onClick={() => setStep(index)}><span>{index < step ? <Check /> : index + 1}</span><small>{label}</small></button>)}
          </div>
          <button className="button primary" type="button" disabled={step === 3 && !showFeedback} onClick={goNext}>
            {step === 4 ? (nextLessonId ? '下一课' : '完成') : '下一步'} <ArrowRight />
          </button>
        </footer>
      </section>
      <TutorDock />
    </div>
  );
}

function LessonIntro({ lesson }: { lesson: NonNullable<ReturnType<typeof getLesson>>['lesson'] }) {
  return (
    <section className="lesson-intro">
      <div className="lesson-kicker"><Sparkles /> 今天要解决的问题</div>
      <h2>{lesson.summary}</h2>
      {lesson.story ? <blockquote>{lesson.story}</blockquote> : null}
      <div className="objective-list"><strong>完成后，你能够：</strong>{lesson.objectives.map((objective) => <span key={objective}><Check /> {objective}</span>)}</div>
      <div className="lesson-mode-row"><span><BookOpenCheck /> 原创课程讲解</span><span><MessageCircleQuestion /> 可随时追问</span><span><Volume2 /> 支持朗读</span></div>
    </section>
  );
}

function LessonConcept({ lesson }: { lesson: NonNullable<ReturnType<typeof getLesson>>['lesson'] }) {
  return (
    <section className="concept-panel">
      <div className="concept-main">
        <p className="section-label">理解重点</p><h2>先看关系，再记方法</h2>
        <div className="key-point-list">{lesson.keyPoints.map((point, index) => <article key={point}><span>{index + 1}</span><p>{point}</p></article>)}</div>
        {lesson.workedExample ? <div className="worked-example"><Lightbulb /><div><strong>例子 / Example</strong><p>{lesson.workedExample}</p></div></div> : null}
      </div>
      <aside className="vocabulary-panel"><h3>本课词汇</h3>{lesson.vocabulary.length ? lesson.vocabulary.map((item) => <dl key={item.term}><dt>{item.term}</dt><dd>{item.meaning}</dd>{item.translation ? <dd className="translation">{item.translation}</dd> : null}</dl>) : <p>把关键概念用自己的话说出来，就是最好的词汇练习。</p>}</aside>
    </section>
  );
}

function Discovery({ lesson }: { lesson: NonNullable<ReturnType<typeof getLesson>>['lesson'] }) {
  const [revealed, setRevealed] = useState<number[]>([]);
  return (
    <section className="discovery-lab">
      <p className="section-label">动手探索 · {lesson.activity}</p>
      <h2>逐张翻开线索，再拼成一个解释</h2>
      <p>先预测每张线索与课题的关系，然后点开检验。</p>
      <div className="clue-board">{lesson.keyPoints.map((point, index) => (
        <button type="button" key={point} className={revealed.includes(index) ? 'clue-card revealed' : 'clue-card'} onClick={() => setRevealed((current) => current.includes(index) ? current : [...current, index])}>
          <span>{revealed.includes(index) ? point : `线索 ${index + 1}`}</span>
          {!revealed.includes(index) ? <Sparkles /> : <Check />}
        </button>
      ))}</div>
      <div className="discovery-prompt"><CircleHelp /><div><strong>你的解释</strong><p>{revealed.length === lesson.keyPoints.length ? '现在试着不用看卡片，把三条线索连成一句完整解释。' : `还差 ${lesson.keyPoints.length - revealed.length} 条线索。先做预测再翻开。`}</p></div></div>
    </section>
  );
}

function BalanceLab({ value, setValue }: { value: number; setValue: (value: number) => void }) {
  const states = [
    { equation: '2x + 5 = 17', left: ['x', 'x', '+5'], right: ['17'], action: '两边同时减去 5', hint: '要消去左边的 +5，等式两边都要做什么？' },
    { equation: '2x = 12', left: ['x', 'x'], right: ['12'], action: '两边同时除以 2', hint: '两个相同的 x 合起来等于 12，怎样找一个 x？' },
    { equation: 'x = 6', left: ['x'], right: ['6'], action: '代回原式检查', hint: '把 6 代入 2x + 5，结果是否为 17？' },
  ];
  const state = states[value];
  return (
    <section className="balance-lab">
      <p className="section-label">互动实验</p><h2>试着保持两边平衡</h2><p>{state.hint}</p>
      <div className="equation-display">{state.equation}</div>
      <div className="scale-lab" data-step={value}>
        <div className="scale-pan left">{state.left.map((block, index) => <span key={`${block}-${index}`}>{block}</span>)}</div>
        <div className="scale-centre"><b>=</b><i /></div>
        <div className="scale-pan right">{state.right.map((block, index) => <span key={`${block}-${index}`}>{block}</span>)}</div>
      </div>
      <div className="balance-actions"><button className="button secondary" type="button" disabled={value === 0} onClick={() => setValue(value - 1)}><RotateCcw /> 重看</button><button className="button primary" type="button" disabled={value === states.length - 1} onClick={() => setValue(Math.min(states.length - 1, value + 1))}>{state.action} <ArrowRight /></button></div>
      {value === states.length - 1 ? <div className="feedback success"><CheckCircle2 /><div><strong>平衡保持住了</strong><p>2(6) + 5 = 17，所以 x = 6 正确。所谓“移项变号”，本质是两边进行相反运算。</p></div></div> : null}
    </section>
  );
}

function LessonSummary({ lesson, alreadyComplete }: { lesson: NonNullable<ReturnType<typeof getLesson>>['lesson']; alreadyComplete: boolean }) {
  return (
    <section className="lesson-summary">
      <span className="summary-seal"><CheckCircle2 /></span>
      <p className="section-label">本课总结</p><h2>{alreadyComplete ? '这一课已经加入你的掌握地图' : '完成检查后就能记录掌握度'}</h2>
      <p>{lesson.summary}</p>
      <div className="summary-grid"><div><strong>现在会做</strong>{lesson.objectives.map((item) => <span key={item}><Check /> {item}</span>)}</div><div><strong>间隔复习</strong><p>系统会根据答题表现安排 1–30 天后的短复习。答错不是扣分，而是决定下一次练什么。</p></div></div>
    </section>
  );
}

