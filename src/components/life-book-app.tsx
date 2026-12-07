'use client';

import { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  CloudOff,
  HardDrive,
  Home,
  LibraryBig,
  Milestone,
  ShieldCheck,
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
import { MemoryBook } from '@/components/memory-book';
import { deleteAudio } from '@/lib/audio-storage';
import { DEFAULT_STORIES, type Story, type ViewKey } from '@/lib/life-book';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'life-book-stories-v1';
const FONT_KEY = 'life-book-large-text';

const NAVIGATION = [
  { id: 'home' as const, label: '首页', icon: Home },
  { id: 'chapters' as const, label: '人生章节', icon: Milestone },
  { id: 'stories' as const, label: '我的故事', icon: LibraryBig },
  { id: 'book' as const, label: '纪念册', icon: BookOpen },
];

const VIEW_TITLES: Record<ViewKey, string> = {
  home: '人生之书',
  chapters: '人生章节',
  stories: '我的故事',
  book: '人生纪念册',
};

export function LifeBookApp() {
  const [view, setView] = useState<ViewKey>('home');
  const [stories, setStories] = useState<Story[]>(DEFAULT_STORIES);
  const [loaded, setLoaded] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);
  const [storyDialogOpen, setStoryDialogOpen] = useState(false);
  const [editingStory, setEditingStory] = useState<Story | null>(null);
  const [initialChapterId, setInitialChapterId] = useState('childhood');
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
    } catch {
      toast.error('本地故事读取失败，已打开示例内容。');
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

  const navigate = (nextView: ViewKey) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openNewStory = (chapterId = 'childhood') => {
    setEditingStory(null);
    setInitialChapterId(chapterId);
    setStoryDialogOpen(true);
  };

  const openEditStory = (story: Story) => {
    setEditingStory(story);
    setInitialChapterId(story.chapterId);
    setStoryDialogOpen(true);
  };

  const handleSaved = (savedStory: Story) => {
    setStories((current) => {
      const exists = current.some((story) => story.id === savedStory.id);
      return exists
        ? current.map((story) => story.id === savedStory.id ? savedStory : story)
        : [savedStory, ...current];
    });
    toast.success(editingStory ? '故事已经更新好了' : '这段回忆已经妥善珍藏');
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

  return (
    <div className={cn('life-book-app', largeText && 'large-text')}>
      <Toaster position="top-center" richColors />
      <aside className="app-sidebar no-print">
        <button type="button" className="brand" onClick={() => navigate('home')} aria-label="返回人生之书首页">
          <span className="brand__mark"><BookOpen /></span>
          <span><strong>人生之书</strong><small>把岁月，慢慢说给你听</small></span>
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
            <strong>回忆，只属于家人</strong>
            <p>故事与录音仅保存在当前浏览器中，不会公开。</p>
          </div>
          <button type="button" className="sidebar-help" onClick={() => setHelpOpen(true)}><CircleHelp /> 使用帮助 <ChevronRight /></button>
          <div className="profile-card">
            <span className="profile-avatar">林</span>
            <span><strong>林秀英</strong><small>我的人生之书</small></span>
            <span className="profile-dot" />
          </div>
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
              promptIndex={promptIndex}
              onPromptChange={() => setPromptIndex((value) => value + 1)}
              onRecord={openNewStory}
              onEdit={openEditStory}
              onNavigate={navigate}
              onChapter={(chapterId) => { setSelectedChapter(chapterId); navigate('chapters'); }}
            />
          ) : null}
          {view === 'chapters' ? (
            <ChaptersView
              stories={stories}
              selectedChapter={selectedChapter}
              onSelect={setSelectedChapter}
              onRecord={openNewStory}
              onShowStories={showChapterStories}
            />
          ) : null}
          {view === 'stories' ? (
            <StoriesView
              stories={stories}
              search={search}
              filterChapter={filterChapter}
              onSearch={setSearch}
              onFilter={setFilterChapter}
              onRecord={() => openNewStory(filterChapter === 'all' ? 'childhood' : filterChapter)}
              onEdit={openEditStory}
              onDelete={(story) => void handleDelete(story)}
            />
          ) : null}
          {view === 'book' ? <MemoryBook stories={stories} onBack={() => navigate('home')} onAdd={() => openNewStory()} /> : null}
        </main>
        <footer className="app-footer no-print"><span>人生之书</span><p>让每一个平凡而珍贵的瞬间，都有处可藏。</p><span>为家人而留</span></footer>
      </div>

      <nav className="mobile-nav no-print" aria-label="移动端主要导航">
        {NAVIGATION.map((item) => {
          const Icon = item.icon;
          return <button key={item.id} type="button" className={view === item.id ? 'is-active' : ''} onClick={() => navigate(item.id)}><Icon /><span>{item.label}</span></button>;
        })}
      </nav>

      <StoryDialog
        key={`${editingStory?.id ?? 'new'}-${initialChapterId}`}
        open={storyDialogOpen}
        onOpenChange={setStoryDialogOpen}
        story={editingStory}
        initialChapterId={initialChapterId}
        onSaved={handleSaved}
      />

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="help-dialog">
          <DialogHeader>
            <span className="help-dialog__icon"><CircleHelp /></span>
            <DialogTitle>慢慢来，我们陪您使用</DialogTitle>
            <DialogDescription>人生之书的三步使用方式</DialogDescription>
          </DialogHeader>
          <div className="help-steps">
            <div><span>01</span><section><strong>选一个问题</strong><p>从童年、家庭或任何突然想起的片段开始，不需要按顺序。</p></section></div>
            <div><span>02</span><section><strong>说出或写下故事</strong><p>点击“开始口述”并允许使用麦克风。录音后，可以由家人帮忙补充标题和文字。</p></section></div>
            <div><span>03</span><section><strong>汇成一本纪念册</strong><p>保存的故事会出现在纪念册里，可以逐页翻阅，也可以打印或保存为 PDF。</p></section></div>
          </div>
          <div className="help-notice"><HardDrive /><div><strong>关于保存</strong><p>当前是本地原型，内容只保存在这台设备的浏览器中。清除浏览器数据会删除内容，重要故事请及时打印留存。</p></div></div>
          <div className="help-notice help-notice--muted"><CloudOff /><div><strong>关于隐私</strong><p>没有云端同步，也不会自动上传。录音需要浏览器麦克风权限，录音不会自动转写。</p></div></div>
          <Button className="primary-button w-full" onClick={() => setHelpOpen(false)}><Check /> 知道了，开始听故事</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
