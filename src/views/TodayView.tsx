import { ArrowRight, BookOpenCheck, CalendarDays, Clock3, Music2, Puzzle, Sparkles, Trophy } from 'lucide-react';
import { getCurriculumStats, getSubjectsByStage, lessonRefs } from '../data/curriculum';
import { buildDailyPlan } from '../lib/mastery';
import { useApp } from '../state/AppContext';
import { StageSwitch } from '../components/AppShell';

const EXAM_DATE = new Date('2026-10-03T07:45:00+08:00');

function daysUntilExam(): number {
  return Math.max(0, Math.ceil((EXAM_DATE.getTime() - Date.now()) / 86_400_000));
}

export function TodayView() {
  const { profile, progress, openLesson, setRoute, setStage } = useApp();
  const plan = buildDailyPlan(progress, 4);
  const stats = getCurriculumStats();
  const completedEntrance = lessonRefs.filter(
    (entry) => entry.subject.stage === 'entrance' && progress.completedLessonIds.includes(entry.lesson.id),
  ).length;
  const entrancePercent = Math.round((completedEntrance / Math.max(1, stats.entranceLessons)) * 100);
  const first = plan[0];

  return (
    <div className="page today-page">
      <section className="today-header">
        <div>
          <p className="eyebrow">2027 隆中华 · 吉隆坡校本部</p>
          <h1>{profile.name}，今天把一件事真正弄懂。</h1>
          <p>先完成最重要的一课，再做短复习。总计约 {plan.reduce((sum, item) => sum + item.lesson.minutes, 0)} 分钟。</p>
        </div>
        <StageSwitch />
      </section>

      <section className="exam-strip" aria-label="入学评估倒数">
        <div className="exam-date-block">
          <CalendarDays aria-hidden="true" />
          <div><strong>10 月 3 日</strong><span>新生入学评估</span></div>
        </div>
        <div className="countdown-number"><strong>{daysUntilExam()}</strong><span>天</span></div>
        <div className="exam-progress">
          <div className="progress-label"><span>入学准备覆盖</span><strong>{entrancePercent}%</strong></div>
          <div className="progress-track"><span style={{ width: `${entrancePercent}%` }} /></div>
          <small>五科核心能力 · 校方尚未公布 2027 详细考试范围</small>
        </div>
        <button className="button secondary" type="button" onClick={() => setRoute('practice')}>
          {progress.diagnosticCompleted ? '再做一次模拟' : '开始能力诊断'}
          <ArrowRight />
        </button>
      </section>

      <div className="today-grid">
        <section className="plan-section">
          <div className="section-heading-row">
            <div>
              <p className="section-label">自适应安排</p>
              <h2>今天的学习计划</h2>
            </div>
            <span className="plan-duration"><Clock3 /> {profile.dailyMinutes} 分钟目标</span>
          </div>
          {first ? (
            <article className="focus-lesson" style={{ '--subject-accent': first.subject.accent } as React.CSSProperties}>
              <div className="focus-copy">
                <span className="lesson-language">{first.subject.answerLanguage}</span>
                <h3>{first.lesson.title}</h3>
                <p>{first.lesson.summary}</p>
                <div className="focus-meta">
                  <span><Clock3 /> {first.lesson.minutes} 分钟</span>
                  <span><Puzzle /> {first.lesson.activity === 'story' ? '故事任务' : '互动解谜'}</span>
                </div>
                <button className="button primary" type="button" onClick={() => openLesson(first.lesson.id)}>
                  开始第一课 <ArrowRight />
                </button>
              </div>
              <div className="focus-visual" aria-hidden="true">
                <span className="equation-line">2x + 5 = 17</span>
                <div className="balance-mini"><i /><b /><i /></div>
                <span className="focus-stamp">知行</span>
              </div>
            </article>
          ) : null}
          <div className="plan-list">
            {plan.slice(1).map(({ subject, lesson }, index) => (
              <button className="plan-row" type="button" key={lesson.id} onClick={() => openLesson(lesson.id)}>
                <span className="plan-index">{index + 2}</span>
                <span className="plan-subject-mark" style={{ background: subject.accent }}>{subject.shortName}</span>
                <span className="plan-row-copy"><strong>{lesson.title}</strong><small>{subject.name} · {lesson.minutes} 分钟</small></span>
                <ArrowRight aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>

        <aside className="today-side">
          <section className="momentum-panel">
            <div className="section-heading-row compact"><h2>本周动力</h2><Trophy /></div>
            <div className="momentum-numbers">
              <div><strong>{progress.streak}</strong><span>连续天数</span></div>
              <div><strong>{progress.stars}</strong><span>掌握星</span></div>
              <div><strong>{progress.xp}</strong><span>学习 XP</span></div>
            </div>
            <p>{progress.streak > 0 ? '稳定比冲刺更有力量。今天完成一课就能守住节奏。' : '从今天的一小步开始，连续学习会在这里留下记录。'}</p>
          </section>
          <button className="discovery-panel" type="button" onClick={() => {
            setStage('junior-one');
            const music = getSubjectsByStage('junior-one').find((subject) => subject.id === 'j1-music');
            const lesson = music?.modules[0]?.lessons[2];
            if (lesson) openLesson(lesson.id);
          }}>
            <span className="discovery-icon"><Music2 /></span>
            <span><small>今日音乐休息</small><strong>用节拍拼出 4/4 小节</strong><em>3 分钟声音谜题</em></span>
            <ArrowRight />
          </button>
          <button className="junior-preview" type="button" onClick={() => { setStage('junior-one'); setRoute('courses'); }}>
            <Sparkles />
            <span><strong>提前看初一</strong><small>{stats.juniorOneSubjects} 科 · {stats.juniorOneLessons} 节课程地图</small></span>
            <ArrowRight />
          </button>
          <div className="source-note">
            <BookOpenCheck />
            <div><strong>课程有出处</strong><p>每课标示学校课程来源；不确定的评估范围会明确说明。</p></div>
          </div>
        </aside>
      </div>
    </div>
  );
}

