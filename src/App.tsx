import { AppShell } from './components/AppShell';
import { Onboarding } from './components/Onboarding';
import { AppProvider, useApp } from './state/AppContext';
import { CoursesView } from './views/CoursesView';
import { LessonView } from './views/LessonView';
import { ParentView } from './views/ParentView';
import { PracticeView } from './views/PracticeView';
import { ProgressView } from './views/ProgressView';
import { SettingsView } from './views/SettingsView';
import { TodayView } from './views/TodayView';
import { TutorView } from './views/TutorView';

function CurrentView() {
  const { route } = useApp();

  switch (route) {
    case 'courses':
      return <CoursesView />;
    case 'lesson':
      return <LessonView />;
    case 'practice':
      return <PracticeView />;
    case 'tutor':
      return <TutorView />;
    case 'progress':
      return <ProgressView />;
    case 'parent':
      return <ParentView />;
    case 'settings':
      return <SettingsView />;
    case 'today':
    default:
      return <TodayView />;
  }
}

function TutorApplication() {
  const { profile, route } = useApp();

  return (
    <>
      <AppShell showRail={route === 'lesson'}>
        <CurrentView />
      </AppShell>
      {!profile.setupComplete ? <Onboarding /> : null}
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <TutorApplication />
    </AppProvider>
  );
}
