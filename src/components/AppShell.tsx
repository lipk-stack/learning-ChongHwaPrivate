import {
  BarChart3,
  BookOpen,
  Flame,
  GraduationCap,
  Home,
  MessageCircleQuestion,
  NotebookPen,
  Search,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import type { ComponentType, CSSProperties, ReactNode, SVGProps } from 'react';
import { getSubjectsByStage } from '../data/curriculum';
import { useApp } from '../state/AppContext';
import type { AppRoute, Subject } from '../types';

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const navItems: Array<{ route: AppRoute; label: string; icon: Icon }> = [
  { route: 'today', label: '今日', icon: Home },
  { route: 'courses', label: '课程', icon: BookOpen },
  { route: 'practice', label: '练习', icon: NotebookPen },
  { route: 'tutor', label: '问老师', icon: MessageCircleQuestion },
  { route: 'progress', label: '进度', icon: BarChart3 },
];

/** Inline style that hands a subject's identity colour to CSS as --accent. */
export function accentStyle(subject: Pick<Subject, 'accent'>): CSSProperties {
  return { '--accent': subject.accent } as CSSProperties;
}

/** The small coloured tile that identifies a subject (e.g. "数学"). */
export function SubjectMark({ subject, size = 'md' }: { subject: Subject; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={`subject-mark subject-mark-${size}`} style={accentStyle(subject)} aria-hidden="true">
      {subject.shortName}
    </span>
  );
}

function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden="true">知</span>
      <span className="brand-text">
        <strong>知行伴学</strong>
        <small>CHPH Tutor</small>
      </span>
    </div>
  );
}

function isActive(current: AppRoute, item: AppRoute) {
  return current === item || (item === 'courses' && current === 'lesson');
}

export function StageSwitch() {
  const { stage, setStage, setSelectedSubjectId } = useApp();
  const set = (value: 'entrance' | 'junior-one') => {
    setStage(value);
    const first = getSubjectsByStage(value)[0];
    if (first) setSelectedSubjectId(first.id);
  };
  return (
    <div className="segmented" role="group" aria-label="学习阶段">
      <button type="button" aria-pressed={stage === 'junior-one'} className={stage === 'junior-one' ? 'active' : ''} onClick={() => set('junior-one')}>
        <GraduationCap aria-hidden="true" />
        初一课程
      </button>
      <button type="button" aria-pressed={stage === 'entrance'} className={stage === 'entrance' ? 'active' : ''} onClick={() => set('entrance')}>
        <ShieldCheck aria-hidden="true" />
        小六衔接
      </button>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { route, setRoute, profile, progress } = useApp();
  return (
    <div className="shell">
      <aside className="sidebar">
        <Brand />
        <nav className="tabbar" aria-label="主要导航">
          {navItems.map(({ route: itemRoute, label, icon: IconComponent }) => (
            <button
              key={itemRoute}
              type="button"
              className={isActive(route, itemRoute) ? 'tab active' : 'tab'}
              aria-current={isActive(route, itemRoute) ? 'page' : undefined}
              onClick={() => setRoute(itemRoute)}
            >
              <IconComponent aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button type="button" className={route === 'settings' ? 'tab active' : 'tab'} onClick={() => setRoute('settings')}>
            <Settings aria-hidden="true" />
            <span>设置</span>
          </button>
          <button type="button" className={route === 'parent' ? 'tab active' : 'tab'} onClick={() => setRoute('parent')}>
            <ShieldCheck aria-hidden="true" />
            <span>家长</span>
          </button>
        </div>
      </aside>

      <div className="shell-main">
        <header className="topbar">
          <div className="topbar-brand"><Brand /></div>
          <div className="topbar-actions">
            <button className="icon-button" type="button" aria-label="搜索课程" onClick={() => setRoute('courses')}>
              <Search aria-hidden="true" />
            </button>
            <button className="streak-pill" type="button" onClick={() => setRoute('progress')} aria-label={`连续学习 ${progress.streak} 天`}>
              <Flame aria-hidden="true" />
              <span>{progress.streak}</span>
            </button>
            <button className="profile-pill" type="button" onClick={() => setRoute('settings')} aria-label={`${profile.name} · 个人设置`}>
              <span className="avatar" aria-hidden="true">{profile.name.slice(0, 1)}</span>
              <span className="profile-name">{profile.name}</span>
            </button>
          </div>
        </header>
        <main className="main" id="main">{children}</main>
      </div>
    </div>
  );
}
