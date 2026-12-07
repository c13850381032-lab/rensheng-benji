'use client';

import { useEffect, useState } from 'react';
import { BookCopy, Check, HardDrive, Settings2, ShieldCheck, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface SettingsViewProps {
  displayName: string;
  demoLoaded: boolean;
  onSaveName: (name: string) => void;
  onLoadDemo: () => void;
}

export function SettingsView({ displayName, demoLoaded, onSaveName, onLoadDemo }: SettingsViewProps) {
  const [name, setName] = useState(displayName);
  const [saved, setSaved] = useState(false);

  useEffect(() => setName(displayName), [displayName]);

  const saveName = () => {
    onSaveName(name.trim());
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="settings-view view-enter">
      <header className="page-heading">
        <div><span className="eyebrow">PREFERENCES</span><h1>让这本书记住<br />您习惯的方式。</h1><p>称呼可以留空，任何时候都能修改。</p></div>
        <div className="page-heading__note"><Settings2 /><br /><strong>简单一点，就很好</strong></div>
      </header>

      <div className="settings-grid">
        <section className="settings-card">
          <div className="settings-card__icon"><UserRound /></div>
          <div className="settings-card__heading"><span>个人偏好</span><h2>希望我们怎么称呼您？</h2><p>只用于首页与纪念册落款，不会影响故事内容。</p></div>
          <label className="field-label">
            <span>您的称呼 <small>选填</small></span>
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="例如：王奶奶、父亲，或您的名字" maxLength={20} />
          </label>
          <Button className="primary-button" onClick={saveName}>{saved ? <Check /> : null}{saved ? '已保存' : '保存称呼'}</Button>
        </section>

        <section className="settings-card settings-privacy">
          <div className="settings-card__icon"><ShieldCheck /></div>
          <div className="settings-card__heading"><span>数据与隐私</span><h2>清楚知道内容去了哪里</h2></div>
          <div className="settings-facts">
            <p><HardDrive /><span><strong>故事、照片与录音</strong>保存在当前浏览器，清除浏览器数据会将其删除。</span></p>
            <p><ShieldCheck /><span><strong>您提交的访谈文字</strong>会由内置大模型用于追问、整理与核查；录音不会发送给模型。</span></p>
          </div>
        </section>
      </div>

      <section className="demo-loader">
        <div><BookCopy /><span><strong>课堂演示辅助</strong><p>主动载入两篇朴实示范故事，用于查看多章节纪念册排版。</p></span></div>
        <Button variant="ghost" onClick={onLoadDemo} disabled={demoLoaded}>{demoLoaded ? '2 篇示范故事已载入' : '载入 2 篇演示示范故事'}</Button>
      </section>
    </div>
  );
}
