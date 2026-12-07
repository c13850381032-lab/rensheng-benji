'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  BookOpenCheck,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  FileText,
  ImagePlus,
  LoaderCircle,
  MapPin,
  ShieldCheck,
  Sparkles,
  Tags,
  Trash2,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { saveAudio } from '@/lib/audio-storage';
import { resizePhoto } from '@/lib/photo';
import { CHAPTERS, type ReviewSession, type Story } from '@/lib/life-book';
import { cn } from '@/lib/utils';

interface StoryReviewProps {
  session: ReviewSession;
  story?: Story | null;
  onBack: () => void;
  onConfirm: (story: Story) => void;
}

interface EntityGroupProps {
  icon: React.ReactNode;
  label: string;
  items: string[];
}

function EntityGroup({ icon, label, items }: EntityGroupProps) {
  return (
    <div className="entity-group">
      <div>{icon}<strong>{label}</strong><span>{items.length}</span></div>
      {items.length ? (
        <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
      ) : <p>原话中未明确提及</p>}
    </div>
  );
}

export function StoryReview({ session, story, onBack, onConfirm }: StoryReviewProps) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [year, setYear] = useState('');
  const [chapterId, setChapterId] = useState(session.chapterId);
  const [photo, setPhoto] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [photoProcessing, setPhotoProcessing] = useState(false);
  const [error, setError] = useState('');
  const { processing } = session;
  const score = processing.verification.faithfulness_score;

  useEffect(() => {
    setTitle(story?.title ?? processing.step2.title);
    setBody(story?.content ?? processing.step2.body);
    setYear(story?.year ?? processing.step2.year);
    setChapterId(story?.chapterId ?? session.chapterId);
    setPhoto(story?.photo);
    setError('');
  }, [session, story, processing.step2]);

  const handlePhoto = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('请选择常见的图片文件。');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('照片请控制在 10MB 以内。');
      return;
    }
    setPhotoProcessing(true);
    try {
      setPhoto(await resizePhoto(file));
    } catch (photoError: unknown) {
      setError(photoError instanceof Error ? photoError.message : '照片处理失败，请重新选择');
    } finally {
      setPhotoProcessing(false);
    }
  };

  const confirmStory = async () => {
    setError('');
    if (!title.trim()) {
      setError('请给这段故事起一个名字，再确认珍藏。');
      return;
    }
    if (!body.trim()) {
      setError('故事正文不能为空。您也可以返回继续补充讲述。');
      return;
    }
    setSaving(true);
    try {
      const audioId = session.audioBlob ? story?.audioId ?? crypto.randomUUID() : story?.audioId;
      if (session.audioBlob && audioId) await saveAudio(audioId, session.audioBlob);
      const now = new Date().toISOString();
      onConfirm({
        id: story?.id ?? crypto.randomUUID(),
        title: title.trim(),
        chapterId,
        year: year.trim(),
        content: body.trim(),
        originalText: session.originalText,
        photo,
        audioId,
        duration: session.audioBlob ? session.audioDuration : story?.duration,
        createdAt: story?.createdAt ?? now,
        updatedAt: now,
        isDemo: story?.isDemo,
        analysis: {
          source: processing.source,
          extraction: processing.extraction,
          verification: processing.verification,
          uncertainties: processing.uncertainties,
        },
      });
    } catch {
      setError('保存时遇到问题。编辑内容仍保留在页面中，请检查浏览器存储空间后重试。');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="story-review view-enter">
      <header className="review-header no-print">
        <Button variant="ghost" onClick={onBack}><ArrowLeft /> 返回，暂不珍藏</Button>
        <div className="review-header__steps"><span className="is-done">01 讲述</span><i /><span className="is-done">02 整理</span><i /><span className="is-current">03 核对确认</span></div>
        <span className="review-header__status"><ShieldCheck /> 尚未进入故事库</span>
      </header>

      <div className="review-title">
        <span className="eyebrow">REVIEW BEFORE KEEPING</span>
        <h1>{story ? '核对修改，再妥善珍藏' : '请核对，再决定如何珍藏'}</h1>
        <p>AI 只协助整理，您讲述的事实由您确认。修改正文不会覆盖原始讲述。</p>
      </div>

      <div className="review-layout">
        <section className="review-editor">
          <div className="review-section-heading"><FileText /><div><span>故事初稿</span><h2>按您的意思修改</h2></div><small>可编辑</small></div>
          <div className="review-form">
            <label className="field-label field-label--wide">
              <span>故事标题 <b>必填</b></span>
              <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="为这段故事起一个朴实的名字" maxLength={40} />
            </label>
            <label className="field-label field-label--wide">
              <span>故事正文 <b>必填</b></span>
              <Textarea className="review-body-input" value={body} onChange={(event) => setBody(event.target.value)} rows={15} />
            </label>
            <label className="field-label">
              <span>大致年代 <small>不确定可以留空</small></span>
              <Input value={year} onChange={(event) => setYear(event.target.value)} placeholder="例如：上世纪七十年代" maxLength={30} />
            </label>
            <label className="field-label">
              <span>所属章节</span>
              <select value={chapterId} onChange={(event) => setChapterId(event.target.value)}>
                {CHAPTERS.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}
              </select>
            </label>
          </div>

          <div className="review-photo">
            <div><Camera /><span><strong>为故事添一张照片</strong><small>选填 · 老照片、书信或相关物件</small></span></div>
            {photo ? (
              <div className="photo-preview">
                <Image src={photo} alt="故事照片预览" width={112} height={88} unoptimized />
                <Button type="button" variant="ghost" size="icon" onClick={() => setPhoto(undefined)} aria-label="移除照片"><Trash2 /></Button>
              </div>
            ) : (
              <label className={cn('photo-upload', photoProcessing && 'is-disabled')}>
                <ImagePlus />{photoProcessing ? '正在处理…' : '选择照片'}
                <input type="file" accept="image/*" disabled={photoProcessing} onChange={(event) => void handlePhoto(event.target.files?.[0])} />
              </label>
            )}
          </div>

          <details className="original-narrative">
            <summary><span><BookOpenCheck /> 查看原始讲述</span><small>只读 · 不会被正文修改覆盖</small><ChevronDown /></summary>
            <div>{session.originalText.split('\n').map((paragraph, index) => <p key={`${index}-${paragraph.slice(0, 8)}`}>{paragraph || ' '}</p>)}</div>
          </details>
        </section>

        <aside className="analysis-panel">
          <div className="review-section-heading"><ShieldCheck /><div><span>非结构化分析与核查</span><h2>整理依据，清楚可见</h2></div></div>

          <div className="faithfulness-card">
            <div className="faithfulness-score"><strong>{score}</strong><span>/ 100</span></div>
            <div><span>口述保真度评分</span><p>只衡量初稿是否忠于原话，不是故事质量评分。</p></div>
            <span className={cn('source-badge', processing.source === 'original' && 'is-original')}>
              {processing.source === 'ai' ? <Sparkles /> : <FileText />}
              {processing.source === 'ai' ? 'AI 初稿' : '原话汇集'}
            </span>
            <div className="score-track"><span style={{ width: `${score}%` }} /></div>
          </div>

          <section className="pipeline-summary">
            <h3>三步处理结果</h3>
            <ol>
              <li className="is-complete"><Check /><span><strong>信息抽取 IE</strong><small>仅使用您的原话</small></span></li>
              <li className="is-complete"><Check /><span><strong>忠实口述整理</strong><small>生成可编辑的第一人称初稿</small></span></li>
              <li className="is-complete"><Check /><span><strong>独立事实核查</strong><small>逐句比对并寻找新增事实</small></span></li>
            </ol>
          </section>

          <section className="entities-panel">
            <div className="analysis-subheading"><Tags /><h3>从原话中抽取的线索</h3></div>
            <EntityGroup icon={<Users />} label="人物" items={processing.extraction.people} />
            <EntityGroup icon={<MapPin />} label="地点" items={processing.extraction.places} />
            <EntityGroup icon={<Clock3 />} label="时间线索" items={processing.extraction.time_clues} />
            <EntityGroup icon={<CalendarDays />} label="关键事件" items={processing.extraction.key_events} />
          </section>

          <section className={cn('uncertainty-panel', processing.uncertainties.length > 0 && 'has-items')}>
            <div><CircleAlert /><span><h3>待您确认清单</h3><small>uncertainties</small></span><b>{processing.uncertainties.length}</b></div>
            {processing.uncertainties.length ? (
              <ul>{processing.uncertainties.map((item, index) => <li key={`${index}-${item}`}><span>{index + 1}</span><p>{item}</p></li>)}</ul>
            ) : <p className="no-uncertainty"><Check /> 未发现需要特别确认的事项，仍建议您通读初稿。</p>}
          </section>
        </aside>
      </div>

      {error ? <div className="form-error review-error" role="alert"><CircleAlert />{error}</div> : null}
      <footer className="review-footer no-print">
        <div><ShieldCheck /><span><strong>由您做最后确认</strong><small>点击右侧按钮后，才会进入「我的故事」与「纪念册」</small></span></div>
        <Button className="primary-button primary-button--large" onClick={() => void confirmStory()} disabled={saving || photoProcessing}>
          {saving ? <><LoaderCircle className="animate-spin" /> 正在珍藏…</> : <><Check /> 确认并珍藏</>}
        </Button>
      </footer>
    </div>
  );
}
