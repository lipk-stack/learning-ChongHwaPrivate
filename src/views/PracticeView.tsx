import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Gamepad2, Sparkles, Trophy } from 'lucide-react';
import { SubjectMark, accentStyle } from '../components/AppShell';
import { getSubjectsByStage } from '../data/curriculum';
import { games, juniorQuestionPool, newestQuestions, type GameDefinition } from '../data/practice';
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

export function PracticeView() {
  const { progress, setPersonalBest } = useApp();
  const [mode, setMode] = useState<'intro' | 'set' | 'game'>('intro');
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

      </div>
    );
  }

  return null;
}
