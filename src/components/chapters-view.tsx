'use client';

import { ArrowRight, Mic, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChapterIcon } from '@/components/chapter-icon';
import { CHAPTERS, type Story } from '@/lib/life-book';

interface ChaptersViewProps {
  stories: Story[];
  selectedChapter: string | null;
  onSelect: (chapterId: string | null) => void;
  onRecord: (chapterId: string) => void;
  onShowStories: (chapterId: string) => void;
}

export function ChaptersView({ stories, selectedChapter, onSelect, onRecord, onShowStories }: ChaptersViewProps) {
  return (
    <div className="chapters-view view-enter">
      <header className="page-heading">
        <div><span className="eyebrow">CHAPTERS OF LIFE</span><h1>每一段岁月，<br />都有自己的光。</h1><p>不必按照顺序。想起哪一段，我们就从哪一段开始。</p></div>
        <div className="page-heading__note">一生的故事<br /><strong>慢慢讲，也很好</strong></div>
      </header>
      <div className="chapter-timeline">
        {CHAPTERS.map((chapter, index) => {
          const chapterStories = stories.filter((story) => story.chapterId === chapter.id);
          const isSelected = selectedChapter === chapter.id;
          return (
            <article
              className={`chapter-row ${isSelected ? 'is-selected' : ''}`}
              key={chapter.id}
              onClick={() => onSelect(isSelected ? null : chapter.id)}
            >
              <div className="chapter-row__number">{String(index + 1).padStart(2, '0')}</div>
              <div className="chapter-row__icon" style={{ backgroundColor: chapter.softColor, color: chapter.color }}><ChapterIcon chapterId={chapter.id} /></div>
              <div className="chapter-row__main">
                <span>{chapter.period}</span>
                <h2>{chapter.title}</h2>
                <p>{chapter.description}</p>
                {isSelected ? (
                  <div className="chapter-row__expanded">
                    <ol className="chapter-question-list">
                      {chapter.prompts.map((question) => <li key={question}>{question}</li>)}
                    </ol>
                    <div>
                      <Button className="primary-button" onClick={(event) => { event.stopPropagation(); onRecord(chapter.id); }}><Mic /> 讲这一段</Button>
                      {chapterStories.length ? <Button variant="outline" onClick={(event) => { event.stopPropagation(); onShowStories(chapter.id); }}>查看 {chapterStories.length} 段故事 <ArrowRight /></Button> : null}
                    </div>
                  </div>
                ) : null}
              </div>
              <div className="chapter-row__status">
                <span>{chapterStories.length ? `${chapterStories.length} 段故事` : '等待讲述'}</span>
                <Button variant="ghost" size="icon" aria-label={isSelected ? `收起${chapter.title}` : `展开${chapter.title}`}><Plus className={isSelected ? 'rotate-45' : ''} /></Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
