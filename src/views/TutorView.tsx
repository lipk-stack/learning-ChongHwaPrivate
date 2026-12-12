import { BookOpenCheck, LockKeyhole, Sparkles } from 'lucide-react';
import { TutorDock } from '../components/TutorDock';

export function TutorView() {
  return (
    <div className="page tutor-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">免费 · 离线课程检索</p>
          <h1>问任何课程问题，先找证据再解释。</h1>
          <p className="lead">老师会在入学与初一课程库中寻找最相关的课，按科目语言作答。找不到足够资料时会直接说明。</p>
          <div className="chip-row">
            <span className="chip"><BookOpenCheck aria-hidden="true" /> 每个答案附课程出处</span>
            <span className="chip"><LockKeyhole aria-hidden="true" /> 不上传孩子资料</span>
            <span className="chip"><Sparkles aria-hidden="true" /> 可连续追问“为什么”</span>
          </div>
        </div>
      </header>
      <TutorDock fullPage />
    </div>
  );
}
