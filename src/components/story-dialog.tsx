'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Camera,
  Check,
  CircleAlert,
  Headphones,
  ImagePlus,
  Mic,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { AudioPlayer } from '@/components/audio-player';
import { saveAudio } from '@/lib/audio-storage';
import { CHAPTERS, formatDuration, getChapter, type Story } from '@/lib/life-book';
import { cn } from '@/lib/utils';

interface StoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  story?: Story | null;
  initialChapterId?: string;
  onSaved: (story: Story) => void;
}

type RecordingStatus = 'idle' | 'recording' | 'stopped';

async function resizePhoto(file: File): Promise<string> {
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('照片读取失败，请重新选择'));
    reader.readAsDataURL(file);
  });

  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => {
      const maxSize = 1200;
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('当前浏览器无法处理照片'));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    image.onerror = () => reject(new Error('照片格式无法识别'));
    image.src = source;
  });
}

export function StoryDialog({
  open,
  onOpenChange,
  story,
  initialChapterId = 'childhood',
  onSaved,
}: StoryDialogProps) {
  const [title, setTitle] = useState('');
  const [chapterId, setChapterId] = useState(initialChapterId);
  const [year, setYear] = useState('');
  const [content, setContent] = useState('');
  const [photo, setPhoto] = useState<string | undefined>();
  const [existingAudioId, setExistingAudioId] = useState<string | undefined>();
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<RecordingStatus>('idle');
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [photoProcessing, setPhotoProcessing] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!open) return;
    setTitle(story?.title ?? '');
    setChapterId(story?.chapterId ?? initialChapterId);
    setYear(story?.year ?? '');
    setContent(story?.content ?? '');
    setPhoto(story?.photo);
    setExistingAudioId(story?.audioId);
    setAudioBlob(null);
    setAudioUrl(null);
    setStatus('idle');
    setSeconds(story?.duration ?? 0);
    setError('');
  }, [open, story, initialChapterId]);

  useEffect(() => {
    if (status !== 'recording') return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    return () => {
      if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const startRecording = async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('当前浏览器不支持录音，可以试试最新版 Chrome、Edge 或 Safari。');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(
        (type) => MediaRecorder.isTypeSupported(type),
      );
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        setStatus('stopped');
        stopTracks();
      };
      recorder.start(250);
      setSeconds(0);
      setStatus('recording');
    } catch (recordingError: unknown) {
      const name = recordingError instanceof DOMException ? recordingError.name : '';
      setError(
        name === 'NotAllowedError'
          ? '麦克风权限未开启。请在浏览器地址栏中允许使用麦克风后再试。'
          : '暂时无法使用麦克风，请检查设备连接，或先手动写下故事。',
      );
      stopTracks();
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
  };

  const resetRecording = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setSeconds(0);
    setStatus('idle');
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
      stopTracks();
    }
    onOpenChange(nextOpen);
  };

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

  const handleSave = async () => {
    setError('');
    if (!title.trim()) {
      setError('请给这段故事起一个名字。');
      return;
    }
    if (!content.trim() && !audioBlob && !existingAudioId) {
      setError('可以录一段口述，或写下几句故事内容，再保存。');
      return;
    }
    setSaving(true);
    try {
      const audioId = audioBlob ? story?.audioId ?? crypto.randomUUID() : existingAudioId;
      if (audioBlob && audioId) await saveAudio(audioId, audioBlob);
      const now = new Date().toISOString();
      onSaved({
        id: story?.id ?? crypto.randomUUID(),
        title: title.trim(),
        chapterId,
        year: year.trim(),
        content: content.trim(),
        photo,
        audioId,
        duration: audioBlob ? seconds : story?.duration,
        createdAt: story?.createdAt ?? now,
        updatedAt: now,
      });
      handleOpenChange(false);
    } catch {
      setError('保存时遇到问题。请检查浏览器存储空间后再试，故事内容仍保留在编辑框中。');
    } finally {
      setSaving(false);
    }
  };

  const chapter = getChapter(chapterId);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="story-dialog" showCloseButton={false}>
        <DialogHeader className="story-dialog__header">
          <div>
            <span className="eyebrow">{story ? '继续整理这段回忆' : '一段新的口述'}</span>
            <DialogTitle>{story ? '编辑故事' : '慢慢说，我在听'}</DialogTitle>
            <DialogDescription>
              不必一次讲得完整，想到哪里，就说到哪里。
            </DialogDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            className="dialog-close-text"
            onClick={() => handleOpenChange(false)}
          >
            稍后再说
          </Button>
        </DialogHeader>

        <div className="story-dialog__body">
          <section className={cn('recorder-panel', status === 'recording' && 'is-recording')}>
            <div className="recorder-prompt">
              <span><Headphones aria-hidden="true" /> 本期小问题</span>
              <p>{chapter.prompt}</p>
            </div>
            <div className="recorder-main">
              <div className="recording-time" aria-live="polite">
                <span className="recording-dot" />
                {status === 'recording' ? '正在聆听' : status === 'stopped' ? '口述已录好' : '准备好就开始'}
                <strong>{formatDuration(seconds)}</strong>
              </div>
              {status === 'idle' ? (
                <Button type="button" className="record-button" onClick={startRecording}>
                  <Mic aria-hidden="true" /> 开始录音
                </Button>
              ) : status === 'recording' ? (
                <Button type="button" className="record-button record-button--stop" onClick={stopRecording}>
                  <Square aria-hidden="true" /> 说完这一段
                </Button>
              ) : (
                <Button type="button" variant="outline" className="record-again" onClick={resetRecording}>
                  <RotateCcw aria-hidden="true" /> 重新录制
                </Button>
              )}
            </div>
            {audioUrl ? <audio className="recorded-audio" controls src={audioUrl} /> : null}
            {!audioUrl && existingAudioId ? (
              <AudioPlayer audioId={existingAudioId} duration={story?.duration} compact />
            ) : null}
            <p className="recorder-note">录音仅保存在此浏览器，不会自动转成文字。您也可以在下方补充文字。</p>
          </section>

          <div className="story-form-grid">
            <label className="field-label field-label--wide">
              <span>故事标题 <b>必填</b></span>
              <Input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="例如：桂花树下的夏天"
                maxLength={40}
              />
            </label>
            <label className="field-label">
              <span>人生章节</span>
              <select value={chapterId} onChange={(event) => setChapterId(event.target.value)}>
                {CHAPTERS.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
            </label>
            <label className="field-label">
              <span>发生年份 <small>大约也可以</small></span>
              <Input
                value={year}
                onChange={(event) => setYear(event.target.value)}
                placeholder="例如：1978"
                maxLength={12}
              />
            </label>
            <label className="field-label field-label--wide">
              <span>故事文字 <small>可以只写几句，之后再慢慢补充</small></span>
              <Textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="那是什么时候？当时有哪些人？最难忘的画面是什么……"
                rows={6}
              />
            </label>
          </div>

          <div className="photo-field">
            <div className="photo-field__text">
              <span><Camera aria-hidden="true" /> 为故事添一张照片 <small>选填</small></span>
              <p>老照片、手写书信或相关物件，都很珍贵。</p>
            </div>
            {photo ? (
              <div className="photo-preview">
                <Image src={photo} alt="故事照片预览" width={112} height={88} unoptimized />
                <Button type="button" variant="ghost" size="icon" onClick={() => setPhoto(undefined)} aria-label="移除照片">
                  <Trash2 />
                </Button>
              </div>
            ) : (
              <label className={cn('photo-upload', photoProcessing && 'is-disabled')}>
                <ImagePlus aria-hidden="true" />
                {photoProcessing ? '正在处理…' : '选择照片'}
                <input
                  type="file"
                  accept="image/*"
                  disabled={photoProcessing}
                  onChange={(event) => void handlePhoto(event.target.files?.[0])}
                />
              </label>
            )}
          </div>

          {error ? (
            <div className="form-error" role="alert"><CircleAlert aria-hidden="true" /> {error}</div>
          ) : null}
        </div>

        <div className="story-dialog__footer">
          <span><Check aria-hidden="true" /> 保存后仍可随时修改</span>
          <Button type="button" className="primary-button" disabled={saving || status === 'recording'} onClick={() => void handleSave()}>
            {saving ? '正在保存…' : '保存这段故事'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
