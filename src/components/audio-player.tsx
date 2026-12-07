'use client';

import { useEffect, useState } from 'react';
import { Headphones, LoaderCircle } from 'lucide-react';
import { getAudio } from '@/lib/audio-storage';
import { formatDuration } from '@/lib/life-book';

interface AudioPlayerProps {
  audioId: string;
  duration?: number;
  compact?: boolean;
}

export function AudioPlayer({ audioId, duration, compact = false }: AudioPlayerProps) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setLoading(true);
    setError(false);
    getAudio(audioId)
      .then((blob) => {
        if (!active) return;
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        } else {
          setError(true);
        }
      })
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [audioId]);

  return (
    <div className={compact ? 'audio-player audio-player--compact' : 'audio-player'}>
      <div className="audio-player__label">
        <Headphones aria-hidden="true" />
        <span>原声口述</span>
        {duration ? <span className="audio-duration">{formatDuration(duration)}</span> : null}
      </div>
      {loading ? (
        <span className="audio-status"><LoaderCircle className="animate-spin" /> 正在读取录音</span>
      ) : url ? (
        <audio className="audio-control" controls preload="metadata" src={url}>
          您的浏览器不支持音频播放。
        </audio>
      ) : error ? (
        <span className="audio-status">此浏览器中未找到这段录音</span>
      ) : null}
    </div>
  );
}
