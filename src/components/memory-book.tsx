'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Feather,
  Plus,
  Printer,
  Quote,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AudioPlayer } from '@/components/audio-player';
import { getChapter, type Story } from '@/lib/life-book';

interface MemoryBookProps {
  stories: Story[];
  displayName: string;
  onBack: () => void;
  onAdd: () => void;
}

export function MemoryBook({ stories, displayName, onBack, onAdd }: MemoryBookProps) {
  const [page, setPage] = useState(0);
  const currentStory = page > 0 ? stories[page - 1] : null;
  const currentChapter = currentStory ? getChapter(currentStory.chapterId) : null;

  return (
    <div className="book-view">
      <div className="book-toolbar no-print">
        <Button variant="ghost" onClick={onBack}><ArrowLeft /> 返回书库</Button>
        <div className="book-toolbar__actions">
          <Button variant="outline" onClick={onAdd}><Plus /> 添加故事</Button>
          <Button className="primary-button" onClick={() => window.print()} disabled={!stories.length}>
            <Printer /> 打印 / 保存 PDF
          </Button>
        </div>
      </div>

      <header className="book-view__header no-print">
        <span className="eyebrow">岁月有痕，故事有声</span>
        <h1>{displayName.trim() ? `${displayName}的` : ''}人生纪念册</h1>
        <p>每一页，都是留给家人的一份礼物。</p>
      </header>

      {!stories.length ? (
        <div className="book-empty no-print">
          <BookOpen aria-hidden="true" />
          <h2>纪念册正等着第一段故事</h2>
          <p>写下或录下一段回忆，它就会出现在这里。</p>
          <Button className="primary-button" onClick={onAdd}><Plus /> 添加第一段故事</Button>
        </div>
      ) : (
        <>
          <div className="book-stage no-print">
            {page === 0 ? (
              <div className="book-cover">
                <div className="book-cover__border">
                  <div className="book-cover__mark"><Feather aria-hidden="true" /></div>
                  <span className="book-cover__kicker">THE BOOK OF LIFE</span>
                  <h2>人生本记</h2>
                  <div className="book-cover__line"><span /> <i>❧</i> <span /></div>
                  <p>{displayName.trim() ? `${displayName} · ` : ''}岁月口述集</p>
                  <blockquote>“平凡的一生，也有值得被记住的光。”</blockquote>
                  <div className="book-cover__footer">
                    <span>家人共同珍藏</span>
                    <span>{stories.length} 段故事 · {new Set(stories.map((story) => story.chapterId)).size} 个章节</span>
                  </div>
                </div>
              </div>
            ) : currentStory && currentChapter ? (
              <article className="book-spread">
                <div className="book-spread__left" style={{ backgroundColor: currentChapter.softColor }}>
                  <span className="book-chapter-number">{String(page).padStart(2, '0')}</span>
                  <div className="book-chapter-title">
                    <span>{currentChapter.period}</span>
                    <h2>{currentChapter.title}</h2>
                  </div>
                  {currentStory.photo ? (
                    <div className="book-photo-frame">
                      <Image
                        src={currentStory.photo}
                        alt={`${currentStory.title}的珍贵照片`}
                        width={480}
                        height={400}
                        unoptimized
                      />
                      <span>一张值得珍藏的照片</span>
                    </div>
                  ) : (
                    <div className="book-botanical" aria-hidden="true">
                      <svg viewBox="0 0 180 250" fill="none">
                        <path d="M92 236C91 183 91 126 102 54M96 139C72 121 55 97 46 68M98 107C123 93 139 73 148 48M93 181C67 168 49 149 36 125M94 161C116 151 135 134 148 111" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M46 68C28 70 23 53 25 39C42 40 54 48 46 68ZM148 48C148 29 162 23 176 24C174 40 165 52 148 48ZM36 125C18 122 12 106 17 92C34 96 45 106 36 125ZM148 111C153 93 168 91 180 96C173 112 162 120 148 111ZM102 54C88 41 94 24 104 13C117 25 120 43 102 54Z" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="1.3" />
                      </svg>
                    </div>
                  )}
                  <Quote className="book-quote-icon" aria-hidden="true" />
                  <p className="book-left-quote">记忆不是回到过去，<br />而是让过去继续陪伴我们。</p>
                </div>
                <div className="book-spread__right">
                  <div className="book-story-meta">
                    <span>{currentChapter.title}</span>
                    {currentStory.year ? <span>{currentStory.year} 年</span> : <span>岁月珍藏</span>}
                  </div>
                  <h2>{currentStory.title}</h2>
                  <div className="book-story-rule"><span /></div>
                  {currentStory.content ? (
                    <p className="book-story-content">{currentStory.content}</p>
                  ) : (
                    <p className="book-story-content book-story-content--muted">这段故事以原声口述珍藏。翻开它，就能再次听见熟悉的声音。</p>
                  )}
                  {currentStory.audioId ? (
                    <AudioPlayer audioId={currentStory.audioId} duration={currentStory.duration} compact />
                  ) : null}
                  <footer className="book-story-footer">
                    <span>{displayName.trim() ? `${displayName} · ` : ''}人生口述</span>
                    <span>— {page} —</span>
                  </footer>
                </div>
              </article>
            ) : null}
          </div>

          <div className="book-pagination no-print">
            <Button variant="outline" size="icon" onClick={() => setPage((value) => Math.max(0, value - 1))} disabled={page === 0} aria-label="上一页">
              <ChevronLeft />
            </Button>
            <div className="book-pagination__center">
              <span>{page === 0 ? '封面' : currentStory?.title}</span>
              <div className="book-page-dots" aria-label="书页导航">
                {[0, ...stories.map((_, index) => index + 1)].map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    className={page === pageNumber ? 'is-active' : ''}
                    onClick={() => setPage(pageNumber)}
                    aria-label={pageNumber === 0 ? '查看封面' : `查看第 ${pageNumber} 页`}
                    aria-current={page === pageNumber ? 'page' : undefined}
                  />
                ))}
              </div>
              <small>{page + 1} / {stories.length + 1}</small>
            </div>
            <Button variant="outline" size="icon" onClick={() => setPage((value) => Math.min(stories.length, value + 1))} disabled={page === stories.length} aria-label="下一页">
              <ChevronRight />
            </Button>
          </div>
        </>
      )}

      <div className="print-book">
        <section className="print-cover">
          <Feather aria-hidden="true" />
          <span>THE BOOK OF LIFE</span>
          <h1>人生本记</h1>
          <p>{displayName.trim() ? `${displayName} · ` : ''}岁月口述集</p>
          <blockquote>平凡的一生，也有值得被记住的光。</blockquote>
        </section>
        {stories.map((story, index) => {
          const chapter = getChapter(story.chapterId);
          return (
            <section className="print-story" key={story.id}>
              <header><span>{chapter.title}</span><span>{story.year || '岁月珍藏'}</span></header>
              <h1>{story.title}</h1>
              {story.photo ? <Image src={story.photo} alt={story.title} width={600} height={400} unoptimized /> : null}
              <p>{story.content || '这段故事以原声口述珍藏。'}</p>
              <footer><span>{displayName.trim() ? `${displayName} · ` : ''}人生口述</span><span>{index + 1}</span></footer>
            </section>
          );
        })}
      </div>
    </div>
  );
}
