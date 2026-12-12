import {
  BarChart3,
  BookOpen,
  BrainCircuit,
  ChevronDown,
  CircleUserRound,
  FlaskConical,
  GraduationCap,
  Home,
  Languages,
  Menu,
  MessageCircleQuestion,
  Music2,
  NotebookPen,
  Palette,
  Search,
  Settings,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import type { ComponentType, ReactNode, SVGProps } from 'react';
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

function subjectIcon(subject: Subject): Icon {
  if (subject.id.includes('science')) return FlaskConical;
  if (subject.id.includes('music')) return Music2;
  if (subject.id.includes('art')) return Palette;
  if (subject.id.includes('computer')) return BrainCircuit;
  if (subject.id.includes('english') || subject.id.includes('bm') || subject.id.includes('chinese')) return Languages;
  if (subject.id.includes('guidance')) return CircleUserRound;
  return GraduationCap;
}

function Brand() {
  return (
    <button className="brand" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      <span className="brand-mark" aria-hidden="true">知</span>
      <span>
        <strong>知行伴学</strong>
        <small>CHPH Tutor</small>
      </span>
    </button>
  );
}

function TopNav() {
  const { route, setRoute, profile, progress } = useApp();
  return (
    <header className="topbar">
      <Brand />
      <nav className="desktop-nav" aria-label="主要导航">
        {navItems.map(({ route: itemRoute, label }) => (
          <button
            key={itemRoute}
            type="button"
            className={route === itemRoute ? 'nav-link active' : 'nav-link'}
            onClick={() => setRoute(itemRoute)}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="top-actions">
        <button className="icon-button search-button" type="button" aria-label="搜索课程" onClick={() => setRoute('courses')}>
          <Search aria-hidden="true" />
        </button>
        <button className="streak-button" type="button" onClick={() => setRoute('progress')} aria-label={`连续学习 ${progress.streak} 天`}>
          <Trophy aria-hidden="true" />
          <span>{progress.streak}</span>
        </button>
        <button className="profile-button" type="button" onClick={() => setRoute('settings')}>
          <span className="avatar">{profile.name.slice(0, 1)}</span>
          <span className="profile-name">{profile.name}</span>
          <ChevronDown aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

function MobileNav() {
  const { route, setRoute } = useApp();
  return (
    <nav className="mobile-nav" aria-label="移动导航">
      {navItems.map(({ route: itemRoute, label, icon: IconComponent }) => (
        <button
          key={itemRoute}
          type="button"
          className={route === itemRoute ? 'mobile-nav-item active' : 'mobile-nav-item'}
          onClick={() => setRoute(itemRoute)}
        >
          <IconComponent aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

export function SubjectRail() {
  const { stage, selectedSubjectId, setSelectedSubjectId, setRoute } = useApp();
  const railSubjects = getSubjectsByStage(stage);
  return (
    <aside className="subject-rail" aria-label="科目">
      <div className="subject-rail-scroll">
        {railSubjects.map((subject) => {
          const IconComponent = subjectIcon(subject);
          return (
            <button
              type="button"
              key={subject.id}
              className={subject.id === selectedSubjectId ? 'subject-rail-item active' : 'subject-rail-item'}
              onClick={() => {
                setSelectedSubjectId(subject.id);
                setRoute('courses');
              }}
              title={subject.name}
            >
              <IconComponent aria-hidden="true" />
              <span>{subject.shortName}</span>
            </button>
          );
        })}
      </div>
      <button className="subject-rail-item rail-settings" type="button" onClick={() => setRoute('settings')}>
        <Settings aria-hidden="true" />
        <span>设置</span>
      </button>
    </aside>
  );
}

export function StageSwitch() {
  const { stage, setStage, setSelectedSubjectId } = useApp();
  const set = (value: 'entrance' | 'junior-one') => {
    setStage(value);
    const first = getSubjectsByStage(value)[0];
    if (first) setSelectedSubjectId(first.id);
  };
  return (
    <div className="stage-switch" role="group" aria-label="学习阶段">
      <button type="button" className={stage === 'junior-one' ? 'active' : ''} onClick={() => set('junior-one')}>
        <GraduationCap aria-hidden="true" />
        初一课程
      </button>
      <button type="button" className={stage === 'entrance' ? 'active' : ''} onClick={() => set('entrance')}>
        <ShieldCheck aria-hidden="true" />
        小六衔接
      </button>
    </div>
  );
}

export function AppShell({ children, showRail = false }: { children: ReactNode; showRail?: boolean }) {
  return (
    <div className={showRail ? 'app-shell with-rail' : 'app-shell'}>
      <TopNav />
      {showRail ? <SubjectRail /> : null}
      <main className="app-main">{children}</main>
      <MobileNav />
      <button className="mobile-menu-fallback" type="button" aria-label="开启菜单">
        <Menu aria-hidden="true" />
      </button>
    </div>
  );
}

