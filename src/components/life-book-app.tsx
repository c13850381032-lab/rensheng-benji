'use client';

import { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  HardDrive,
  Home,
  LibraryBig,
  Milestone,
  Settings2,
  ShieldCheck,
  Sparkles,
  Type,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Dashboard } from '@/components/dashboard';
import { ChaptersView } from '@/components/chapters-view';
import { StoriesView } from '@/components/stories-view';
import { StoryDialog } from '@/components/story-dialog';
import { StoryReview } from '@/components/story-review';
import { MemoryBook } from '@/components/memory-book';
import { SettingsView } from '@/components/settings-view';
import { deleteAudio } from '@/lib/audio-storage';
import {
  createOriginalProcessing,
  DEFAULT_STORIES,
  DEMO_STORIES,
  type ReviewSession,
  type Story,
  type StoryProcessingResult,
  type ViewKey,
} from '@/lib/life-book';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'life-book-stories-v2';
const FONT_KEY = 'life-book-large-text';
const PROFILE_KEY = 'life-book-profile-v1';

type AppView = ViewKey | 'review';

const NAVIGATION = [
  { id: 'home' as const, label: '首页', icon: Home },
  { id: 'chapters' as const, label: '人生章节', icon: Milestone },
  { id: 'stories' as const, label: '我的故事', icon: LibraryBig },
  { id: 'book' as const, label: '纪念册', icon: BookOpen },
  { id: 'settings' as const, label: '设置', icon: Settings2 },
];

const VIEW_TITLES: Record<AppView, string> = {
  home: '人生本记',
  chapters: '人生章节',
  stories: '我的故事',
  book: '人生纪念册',
  settings: '偏好设置',
  review: '故事核对确认',
};

function processingForStory(story: Story): StoryProcessingResult {
  const originalText = story.originalText || story.content;
  const fallback = createOriginalProcessing(originalText);
  const base: StoryProcessingResult = story.analysis ? {
    source: story.analysis.source,
    step1: story.analysis.extraction,
    step2: fallback.step2,
    step3: story.analysis.verification,
    extraction: story.analysis.extraction,
    verification: story.analysis.verification,
    uncertainties: story.analysis.uncertainties,
  } : fallback;
  return {
    ...base,
    step2: {
      ...base.step2,
      title: story.title,
      body: story.content,
      year: story.year,
    },
  };
}

export function LifeBookApp() {
  const [view, setView] = useState<AppView>('home');
  const [stories, setStories] = useState<Story[]>(DEFAULT_STORIES);
  const [loaded, setLoaded] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);
  const [storyDialogOpen, setStoryDialogOpen] = useState(false);
  const [editingStory, setEditingStory] = useState<Story | null>(null);
  const [reviewSession, setReviewSession] = useState<ReviewSession | null>(null);
  const [initialChapterId, setInitialChapterId] = useState('origins');
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const [filterChapter, setFilterChapter] = useState('all');
  const [search, setSearch] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) setStories(parsed as Story[]);
      }
      setLargeText(window.localStorage.getItem(FONT_KEY) === 'true');
      setDisplayName(window.localStorage.getItem(PROFILE_KEY) ?? '');
    } catch {
      toast.error('本地故事读取失败，当前内容没有被修改。');
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stories));
    } catch {
      toast.error('浏览器存储空间不足，请减少照片后重试。');
    }
  }, [stories, loaded]);

  const navigate = (nextView: AppView) => {
    if (view === 'review' && nextView !== 'review' && reviewSession) {
      const shouldLeave = window.confirm('这段故事还没有确认珍藏，确定离开核对页吗？');
      if (!shouldLeave) return;
      setReviewSession(null);
      setEditingStory(null);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openNewStory = (chapterId = 'origins') => {
    setEditingStory(null);
    setInitialChapterId(chapterId);
    setStoryDialogOpen(true);
  };

  const openEditStory = (story: Story) => {
    const originalText = story.originalText || story.content;
    setEditingStory(story);
    setReviewSession({
      chapterId: story.chapterId,
      messages: [],
      originalText,
      processing: processingForStory(story),
      audioBlob: null,
      audioDuration: story.duration ?? 0,
    });
    setView('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReady = (session: ReviewSession) => {
    setEditingStory(null);
    setReviewSession(session);
    setView('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaved = (savedStory: Story) => {
    setStories((current) => {
      const exists = current.some((story) => story.id === savedStory.id);
      return exists
        ? current.map((story) => story.id === savedStory.id ? savedStory : story)
        : [savedStory, ...current];
    });
    toast.success(editingStory ? '故事修改已确认并保存' : '这段回忆已经确认并妥善珍藏');
    setReviewSession(null);
    setEditingStory(null);
    setView('stories');
  };

  const handleDelete = async (story: Story) => {
    if (!window.confirm(`确定删除《${story.title}》吗？删除后无法恢复。`)) return;
    try {
      if (story.audioId) await deleteAudio(story.audioId);
      setStories((current) => current.filter((item) => item.id !== story.id));
      toast.success('故事已删除');
    } catch {
      toast.error('暂时无法删除，请稍后再试。');
    }
  };

  const showChapterStories = (chapterId: string) => {
    setFilterChapter(chapterId);
    setSearch('');
    navigate('stories');
  };

  const toggleLargeText = () => {
    setLargeText((current) => {
      window.localStorage.setItem(FONT_KEY, String(!current));
      return !current;
    });
  };

  const saveDisplayName = (name: string) => {
    setDisplayName(name);
    window.localStorage.setItem(PROFILE_KEY, name);
    toast.success(name ? '称呼已保存' : '称呼已清空');
  };

  const loadDemoStories = () => {
    setStories((current) => {
      const missing = DEMO_STORIES.filter((demo) => !current.some((story) => story.id === demo.id));
      return [...missing, ...current];
    });
    toast.success('已载入 2 篇演示示范故事，可在我的故事中查看');
  };

  const leaveReview = () => {
    setReviewSession(null);
    setEditingStory(null);
    setView(editingStory ? 'stories' : 'home');
  };

  const demoLoaded = DEMO_STORIES.every((demo) => stories.some((story) => story.id === demo.id));

  return (
    <div className={cn('life-book-app', largeText && 'large-text')}>
      <Toaster position="top-center" richColors />
      <aside className="app-sidebar no-print">
        <button type="button" className="brand" onClick={() => navigate('home')} aria-label="返回人生本记首页">
          <span className="brand__mark"><BookOpen /></span>
          <span><strong>人生本记</strong><small>把岁月，慢慢说给你听</small></span>
        </button>
        <nav className="sidebar-nav" aria-label="主要导航">
          <span className="sidebar-nav__label">我的书房</span>
          {NAVIGATION.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} type="button" className={view === item.id ? 'is-active' : ''} onClick={() => navigate(item.id)} aria-current={view === item.id ? 'page' : undefined}>
                <Icon /><span>{item.label}</span>{view === item.id ? <ChevronRight className="nav-arrow" /> : null}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card">
            <span><ShieldCheck /></span>
            <strong>讲述，由您自己做主</strong>
            <p>故事与录音保存在当前浏览器，AI 只处理您提交的文字。</p>
          </div>
          <button type="button" className="sidebar-help" onClick={() => setHelpOpen(true)}><CircleHelp /> 使用帮助 <ChevronRight /></button>
          <button type="button" className="profile-card" onClick={() => navigate('settings')} aria-label="打开称呼与偏好设置">
            <span className="profile-avatar">{displayName.trim().slice(0, 1) || '记'}</span>
            <span><strong>{displayName || '未设置称呼'}</strong><small>我的人生本记</small></span>
            <Settings2 />
          </button>
        </div>
      </aside>

      <div className="app-workspace">
        <header className="app-topbar no-print">
          <div className="mobile-brand"><span><BookOpen /></span><strong>{VIEW_TITLES[view]}</strong></div>
          <div className="topbar-breadcrumb"><span>我的书房</span><ChevronRight /><strong>{VIEW_TITLES[view]}</strong></div>
          <div className="topbar-actions">
            <span className="save-status"><span /> {loaded ? '已在此设备保存' : '正在打开书房'}</span>
            <button type="button" className={cn('font-toggle', largeText && 'is-active')} onClick={toggleLargeText} aria-pressed={largeText} title="切换大字阅读模式"><Type /> <span>{largeText ? '标准字' : '大字模式'}</span></button>
            <button type="button" className="topbar-help" onClick={() => setHelpOpen(true)} aria-label="打开使用帮助"><CircleHelp /></button>
          </div>
        </header>

        <main className="app-main">
          {view === 'home' ? (
            <Dashboard
              stories={stories}
              displayName={displayName}
              promptIndex={promptIndex}
              onPromptChange={() => setPromptIndex((value) => value + 1)}
              onRecord={openNewStory}
              onEdit={openEditStory}
              onNavigate={navigate}
              onChapter={(chapterId) => { setSelectedChapter(chapterId); navigate('chapters'); }}
            />
          ) : null}
          {view === 'chapters' ? (
            <ChaptersView stories={stories} selectedChapter={selectedChapter} onSelect={setSelectedChapter} onRecord={openNewStory} onShowStories={showChapterStories} />
          ) : null}
          {view === 'stories' ? (
            <StoriesView
              stories={stories}
              search={search}
              filterChapter={filterChapter}
              onSearch={setSearch}
              onFilter={setFilterChapter}
              onRecord={() => openNewStory(filterChapter === 'all' ? 'origins' : filterChapter)}
              onEdit={openEditStory}
              onDelete={(story) => void handleDelete(story)}
            />
          ) : null}
          {view === 'book' ? <MemoryBook stories={stories} displayName={displayName} onBack={() => navigate('home')} onAdd={() => openNewStory()} /> : null}
          {view === 'settings' ? <SettingsView displayName={displayName} demoLoaded={demoLoaded} onSaveName={saveDisplayName} onLoadDemo={loadDemoStories} /> : null}
          {view === 'review' && reviewSession ? <StoryReview session={reviewSession} story={editingStory} onBack={leaveReview} onConfirm={handleSaved} /> : null}
        </main>
        <footer className="app-footer no-print"><span>人生本记</span><p>让每一个平凡而珍贵的瞬间，都有处可藏。</p><span>为家人而留</span></footer>
      </div>

      <nav className="mobile-nav no-print" aria-label="移动端主要导航">
        {NAVIGATION.map((item) => {
          const Icon = item.icon;
          return <button key={item.id} type="button" className={view === item.id ? 'is-active' : ''} onClick={() => navigate(item.id)}><Icon /><span>{item.label}</span></button>;
        })}
      </nav>

      <StoryDialog key={initialChapterId} open={storyDialogOpen} onOpenChange={setStoryDialogOpen} initialChapterId={initialChapterId} onReady={handleReady} />

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="help-dialog">
          <DialogHeader>
            <span className="help-dialog__icon"><CircleHelp /></span>
            <DialogTitle>慢慢来，我们陪您使用</DialogTitle>
            <DialogDescription>人生本记的三步使用方式</DialogDescription>
          </DialogHeader>
          <div className="help-steps">
            <div><span>01</span><section><strong>选一个问题</strong><p>十章问题没有先后顺序，任何一题都可以跳过或更换。</p></section></div>
            <div><span>02</span><section><strong>讲述，再核对</strong><p>AI 会根据文字温和追问并整理初稿。您可以修改初稿、查看原始讲述和待确认清单。</p></section></div>
            <div><span>03</span><section><strong>确认后汇成纪念册</strong><p>只有点击“确认并珍藏”，故事才会进入我的故事与纪念册。</p></section></div>
          </div>
          <div className="help-notice"><HardDrive /><div><strong>关于保存</strong><p>故事、照片与录音保存在当前浏览器。清除浏览器数据会删除内容，重要故事请及时打印留存。</p></div></div>
          <div className="help-notice help-notice--muted"><Sparkles /><div><strong>关于 AI 与录音</strong><p>您提交的文字会由内置大模型用于追问、整理和核查。录音需要麦克风权限，只保存原声，不会自动转写或发送给模型。</p></div></div>
          <Button className="primary-button w-full" onClick={() => setHelpOpen(false)}><Check /> 知道了，开始听故事</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
