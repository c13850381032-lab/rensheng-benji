'use client';

import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Headphones,
  Mic,
  Plus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChapterIcon } from '@/components/chapter-icon';
import { StoryCard } from '@/components/story-card';
import { CHAPTERS, PROMPTS, type Story, type ViewKey } from '@/lib/life-book';

interface DashboardProps {
  stories: Story[];
  displayName: string;
  promptIndex: number;
  onPromptChange: () => void;
  onRecord: (chapterId?: string) => void;
  onEdit: (story: Story) => void;
  onNavigate: (view: ViewKey) => void;
  onChapter: (chapterId: string) => void;
}

export function Dashboard({
  stories,
  displayName,
  promptIndex,
  onPromptChange,
  onRecord,
  onEdit,
  onNavigate,
  onChapter,
}: DashboardProps) {
  const prompt = PROMPTS[promptIndex % PROMPTS.length];
  const chapterCount = new Set(stories.map((story) => story.chapterId)).size;
  const recentStories = [...stories]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 3);

  return (
    <div className="dashboard view-enter">
      <section className="dashboard-hero">
        <div className="dashboard-hero__copy">
          <div className="welcome-label"><span /> {displayName ? `${displayName}，今天也想听听您的故事` : '今天，也想听听您的故事'}</div>
          <h1>您的故事，<br />值得被<span>温柔珍藏。</span></h1>
          <p>从一个问题开始，聊聊那些难忘的人与事。<br />不必着急，我们慢慢说，细细听。</p>
          <div className="hero-actions">
            <Button className="hero-primary" onClick={() => onRecord()}><Mic /> 开始口述 <ArrowRight /></Button>
            <Button variant="ghost" className="hero-secondary" onClick={() => onNavigate('book')}><BookOpen /> 翻开纪念册</Button>
          </div>
          <div className="hero-reassurance"><Headphones /> 原声与文字，都会替您好好保存</div>
        </div>
        <div className="dashboard-hero__keepsake">
          <div className="keepsake-card">
            <span className="keepsake-card__label">MY LIFE STORIES</span>
            <div className="keepsake-card__monogram">{displayName.trim().slice(0, 1) || '记'}</div>
            <h2>人生本记</h2>
            <div className="keepsake-card__ornament"><span /> ❧ <span /></div>
            <p>把岁月的微光，<br />留给最爱的人。</p>
            <footer><span>始于此刻</span><span>家人珍藏</span></footer>
          </div>
          <div className="keepsake-note">
            <Sparkles aria-hidden="true" />
            <span><strong>{stories.length}</strong> 段故事已被珍藏</span>
          </div>
          <svg className="hero-botanical" viewBox="0 0 140 180" fill="none" aria-hidden="true">
            <path d="M66 176C67 124 74 79 96 21M74 115C52 100 38 81 30 57M82 76C102 67 117 51 127 32M68 144C49 139 33 126 20 108" stroke="currentColor" strokeWidth="1.4" />
            <path d="M30 57C15 56 10 43 13 31C27 32 37 41 30 57ZM127 32C127 17 139 11 151 13C148 27 140 36 127 32ZM20 108C5 103 3 89 8 78C22 83 30 94 20 108ZM96 21C84 10 90 2 98 0C108 9 109 18 96 21Z" fill="currentColor" fillOpacity=".12" stroke="currentColor" />
          </svg>
        </div>
      </section>

      <section className="home-grid">
        <div className="recent-section">
          <div className="section-heading">
            <div><span className="eyebrow">RECENT MEMORIES</span><h2>最近珍藏的故事</h2></div>
            <Button variant="ghost" onClick={() => onNavigate('stories')}>查看全部 <ChevronRight /></Button>
          </div>
          {recentStories.length ? (
            <div className="recent-story-grid">
              {recentStories.map((story) => <StoryCard key={story.id} story={story} onEdit={onEdit} compact />)}
            </div>
          ) : (
            <div className="inline-empty"><BookOpen /><p>第一段故事，会成为这本书最好的开始。</p></div>
          )}
        </div>
        <aside className="daily-prompt">
          <div className="daily-prompt__top"><span><Sparkles /> 今日口述灵感</span><small>不用准备，真实就很好</small></div>
          <div className="daily-prompt__quote">“</div>
          <h3>{prompt.text}</h3>
          <p>可以从一个画面、一种味道，或一个记得很清楚的人说起。</p>
          <Button className="prompt-record" onClick={() => onRecord(prompt.chapterId)}><Mic /> 就聊这个</Button>
          <button type="button" className="prompt-refresh" onClick={onPromptChange}><RefreshCw /> 换一个问题</button>
        </aside>
      </section>

      <section className="chapter-preview">
        <div className="section-heading">
          <div><span className="eyebrow">CHAPTERS OF LIFE</span><h2>沿着时光，慢慢往回走</h2></div>
          <span className="chapter-progress">已讲述 {chapterCount} 个章节 · 共 {CHAPTERS.length} 章</span>
        </div>
        <div className="chapter-preview__grid">
          {CHAPTERS.map((chapter) => {
            const count = stories.filter((story) => story.chapterId === chapter.id).length;
            return (
              <button type="button" className="chapter-mini-card" key={chapter.id} onClick={() => onChapter(chapter.id)}>
                <span className="chapter-mini-card__icon" style={{ color: chapter.color, backgroundColor: chapter.softColor }}><ChapterIcon chapterId={chapter.id} /></span>
                <span><strong>{chapter.title}</strong><small>{count ? `${count} 段故事` : chapter.period}</small></span>
                {count ? <ChevronRight /> : <Plus />}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
