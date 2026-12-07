'use client';

import { BookOpen, Mic, Plus, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StoryCard } from '@/components/story-card';
import { CHAPTERS, getChapter, type Story } from '@/lib/life-book';

interface StoriesViewProps {
  stories: Story[];
  search: string;
  filterChapter: string;
  onSearch: (value: string) => void;
  onFilter: (chapterId: string) => void;
  onRecord: () => void;
  onEdit: (story: Story) => void;
  onDelete: (story: Story) => void;
}

export function StoriesView({
  stories,
  search,
  filterChapter,
  onSearch,
  onFilter,
  onRecord,
  onEdit,
  onDelete,
}: StoriesViewProps) {
  const normalizedSearch = search.trim().toLowerCase();
  const filteredStories = stories.filter((story) => {
    const matchesChapter = filterChapter === 'all' || story.chapterId === filterChapter;
    const matchesSearch = !normalizedSearch || `${story.title}${story.content}${story.year}`.toLowerCase().includes(normalizedSearch);
    return matchesChapter && matchesSearch;
  });

  return (
    <div className="stories-view view-enter">
      <header className="page-heading page-heading--row">
        <div><span className="eyebrow">MY PRECIOUS STORIES</span><h1>我的故事</h1><p>一共珍藏了 {stories.length} 段回忆，每一段都可以随时补充。</p></div>
        <Button className="primary-button primary-button--large" onClick={onRecord}><Mic /> 记录新故事</Button>
      </header>
      <div className="story-tools">
        <label className="story-search"><Search aria-hidden="true" /><Input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="搜索故事标题、内容或年份" aria-label="搜索故事" />{search ? <button type="button" onClick={() => onSearch('')} aria-label="清空搜索"><X /></button> : null}</label>
        <span className="story-tools__hint"><BookOpen /> 所有内容仅保存在此浏览器</span>
      </div>
      <div className="story-filters" aria-label="按人生章节筛选">
        <button type="button" className={filterChapter === 'all' ? 'is-active' : ''} onClick={() => onFilter('all')}>全部 <span>{stories.length}</span></button>
        {CHAPTERS.map((chapter) => {
          const count = stories.filter((story) => story.chapterId === chapter.id).length;
          return <button type="button" key={chapter.id} className={filterChapter === chapter.id ? 'is-active' : ''} onClick={() => onFilter(chapter.id)}>{chapter.title}{count ? <span>{count}</span> : null}</button>;
        })}
      </div>
      {filteredStories.length ? (
        <div className="story-library-grid">
          {filteredStories.map((story) => <StoryCard key={story.id} story={story} onEdit={onEdit} onDelete={onDelete} />)}
          <button type="button" className="add-story-card" onClick={onRecord}><span><Plus /></span><strong>再添一段回忆</strong><small>一个瞬间，也值得被记住</small></button>
        </div>
      ) : (
        <div className="library-empty">
          <span><Search /></span>
          <h2>没有找到相关故事</h2>
          <p>{search ? `没有与“${search}”相符的内容，换个关键词试试。` : `“${getChapter(filterChapter).title}”章节还没有故事。`}</p>
          <Button variant="outline" onClick={() => { onSearch(''); onFilter('all'); }}>查看全部故事</Button>
        </div>
      )}
    </div>
  );
}
