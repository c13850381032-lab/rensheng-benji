'use client';

import Image from 'next/image';
import { Headphones, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChapterIcon } from '@/components/chapter-icon';
import { formatDuration, getChapter, type Story } from '@/lib/life-book';
import { cn } from '@/lib/utils';

interface StoryCardProps {
  story: Story;
  onEdit: (story: Story) => void;
  onDelete?: (story: Story) => void;
  compact?: boolean;
}

export function StoryCard({ story, onEdit, onDelete, compact = false }: StoryCardProps) {
  const chapter = getChapter(story.chapterId);

  return (
    <article className={cn('story-card', compact && 'story-card--compact')}>
      <div className="story-card__art" style={{ backgroundColor: chapter.softColor }}>
        {story.photo ? (
          <Image src={story.photo} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" unoptimized />
        ) : (
          <>
            <span className="story-card__art-ring" />
            <ChapterIcon chapterId={chapter.id} />
            <span className="story-card__art-word">{chapter.title}</span>
          </>
        )}
        <span className="story-card__year" style={{ color: chapter.color }}>{story.year || '岁月珍藏'}</span>
      </div>
      <div className="story-card__body">
        <div className="story-card__meta">
          <span style={{ color: chapter.color }}>{chapter.title}</span>
          {story.audioId ? <span className="story-audio-badge"><Headphones /> {formatDuration(story.duration)}</span> : null}
        </div>
        <h3>{story.title}</h3>
        <p>{story.content || '这段故事以原声口述珍藏，点击编辑可再次聆听。'}</p>
        <footer>
          <button type="button" className="story-read-button" onClick={() => onEdit(story)}>
            整理这段故事 <span aria-hidden="true">↗</span>
          </button>
          <div className="story-card__actions">
            <Button variant="ghost" size="icon-sm" onClick={() => onEdit(story)} aria-label={`编辑${story.title}`}><Pencil /></Button>
            {onDelete ? <Button variant="ghost" size="icon-sm" onClick={() => onDelete(story)} aria-label={`删除${story.title}`}><Trash2 /></Button> : null}
          </div>
        </footer>
      </div>
    </article>
  );
}
