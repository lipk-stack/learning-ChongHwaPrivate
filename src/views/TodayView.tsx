import { ArrowRight, BookOpenCheck, CalendarDays, Clock3, Music2, NotebookPen, Sparkles, Star, Flame, Zap } from 'lucide-react';
import { getCurriculumStats, getSubjectsByStage, lessonRefs } from '../data/curriculum';
import { contentAddedOn, latestContentDate } from '../data/content';
import { buildDailyPlan } from '../lib/mastery';
import { useApp } from '../state/AppContext';
import { StageSwitch, SubjectMark, accentStyle } from '../components/AppShell';

function formatDay(day: string): string {
  const [, month, date] = day.split('-');
  return `${Number(month)} 月 ${Number(date)} 日`;
}

export function TodayView() {
  const { profile, progress, openLesson, setRoute, setStage } = useApp();
  const plan = buildDailyPlan(progress, 4);
  const stats = getCurriculumStats();
  const completedJunior = lessonRefs.filter(
    (entry) => entry.subject.stage === 'junior-one' && progress.completedLessonIds.includes(entry.lesson.id),
  ).length;
  const juniorPercent = Math.round((completedJunior / Math.max(1, stats.juniorOneLessons)) * 100);
  const latest = latestContentDate();
  const added = latest ? contentAddedOn(latest) : { lessons: [], questions: [] };
  const first = plan[0];
  const totalMinutes = plan.reduce((sum, item) => sum + item.lesson.minutes, 0);

  return (
    <div className="page today-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">隆中华初一 · 统考与政府考双轨</p>
          <h1>{profile.name}，今天把一件事真正弄懂。</h1>
          <p className="lead">先读懂一课，再做几道题检查。今天约 {totalMinutes} 分钟。</p>
        </div>
        <StageSwitch />
      </header>

      <div className="two-col">
        <div className="stack">
          {first ? (
            <article className="focus-card" style={accentStyle(first.subject)}>
              <div className="focus-top">
                <SubjectMark subject={first.subject} size="lg" />
                <div>
                  <p className="eyebrow">今天的第一课 · {first.subject.name}</p>
                  <h2>{first.lesson.title}</h2>
                </div>
              </div>
              <p>{first.lesson.summary}</p>
              <div className="chip-row">
                <span className="chip"><Clock3 aria-hidden="true" /> {first.lesson.minutes} 分钟</span>
                <span className="chip"><NotebookPen aria-hidden="true" /> 课文 + {first.lesson.checks.length} 题</span>
              </div>
              <button className="button primary large" type="button" onClick={() => openLesson(first.lesson.id)}>
                开始第一课 <ArrowRight aria-hidden="true" />
              </button>
            </article>
          ) : null}

          {plan.length > 1 ? (
            <section className="card" aria-labelledby="plan-title">
              <div className="card-head">
                <h2 id="plan-title">今天的学习计划</h2>
                <span className="chip"><Clock3 aria-hidden="true" /> {profile.dailyMinutes} 分钟目标</span>
              </div>
              <ul className="row-list">
                {plan.slice(1).map(({ subject, lesson }, index) => (
                  <li key={lesson.id}>
                    <button className="list-row" type="button" onClick={() => openLesson(lesson.id)}>
                      <span className="row-index">{index + 2}</span>
                      <SubjectMark subject={subject} size="sm" />
                      <span className="row-main">
                        <strong>{lesson.title}</strong>
                        <small>{subject.name} · {lesson.minutes} 分钟 · 课文 + {lesson.checks.length} 题</small>
                      </span>
                      <ArrowRight className="row-arrow" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="card" aria-label="初一课程进度">
            <div className="progress-label"><span>初一课程完成</span><strong>{juniorPercent}%</strong></div>
            <div className="progress-track"><span style={{ width: `${juniorPercent}%` }} /></div>
            <p className="muted small">{stats.juniorOneSubjects} 科 · {stats.juniorOneLessons} 课 · 按校方课程简介、统考考纲与 KSSM 中一课纲整理</p>
            <div className="update-row">
              <CalendarDays aria-hidden="true" />
              <span>
                <strong>{latest ? formatDay(latest) : '每日更新'}</strong>
                <small>{latest ? `新增 ${added.lessons.length} 课 · ${added.questions.length} 题` : '新题会每天加入'}</small>
              </span>
              <button className="button secondary" type="button" onClick={() => setRoute('practice')}>
                单元测验与游戏 <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>

        <aside className="stack">
          <section className="card" aria-labelledby="momentum-title">
            <h2 id="momentum-title">本周动力</h2>
            <div className="stat-row">
              <div className="stat"><Flame aria-hidden="true" /><strong>{progress.streak}</strong><small>连续天数</small></div>
              <div className="stat"><Star aria-hidden="true" /><strong>{progress.stars}</strong><small>掌握星</small></div>
              <div className="stat"><Zap aria-hidden="true" /><strong>{progress.xp}</strong><small>学习 XP</small></div>
            </div>
            <p className="muted small">{progress.streak > 0 ? '稳定比冲刺更有力量。今天完成一课就能守住节奏。' : '从今天的一小步开始，连续学习会在这里留下记录。'}</p>
          </section>

          <button className="tile-button" type="button" onClick={() => {
            setStage('junior-one');
            const music = getSubjectsByStage('junior-one').find((subject) => subject.id === 'j1-music');
            const lesson = music?.modules[0]?.lessons[2];
            if (lesson) openLesson(lesson.id);
          }}>
            <span className="tile-icon"><Music2 aria-hidden="true" /></span>
            <span className="row-main"><small>今日音乐休息</small><strong>用节拍拼出 4/4 小节</strong></span>
            <ArrowRight className="row-arrow" aria-hidden="true" />
          </button>
          <button className="tile-button" type="button" onClick={() => { setStage('entrance'); setRoute('courses'); }}>
            <span className="tile-icon"><Sparkles aria-hidden="true" /></span>
            <span className="row-main"><strong>小六衔接复习</strong><small>{stats.entranceSubjects} 科 · {stats.entranceLessons} 节基础课，打稳小学底子</small></span>
            <ArrowRight className="row-arrow" aria-hidden="true" />
          </button>
          <div className="note-card">
            <BookOpenCheck aria-hidden="true" />
            <div><strong>课程有出处</strong><p>每课标示学校课程来源；不确定的评估范围会明确说明。</p></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
