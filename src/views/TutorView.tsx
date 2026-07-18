import { BookOpenCheck, LockKeyhole, Sparkles } from 'lucide-react';
import { TutorDock } from '../components/TutorDock';

export function TutorView() {
  return (
    <div className="page tutor-page">
      <section className="tutor-page-intro">
        <p className="section-label">免费 · 离线课程检索</p>
        <h1>问任何课程问题，先找证据再解释。</h1>
        <p>老师会在入学与初一课程库中寻找最相关的课，按科目语言作答。找不到足够资料时会直接说明。</p>
        <div className="tutor-principles"><span><BookOpenCheck /> 每个答案附课程出处</span><span><LockKeyhole /> 不上传孩子资料</span><span><Sparkles /> 可连续追问“为什么”</span></div>
      </section>
      <TutorDock fullPage />
    </div>
  );
}

