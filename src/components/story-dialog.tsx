'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CircleAlert,
  Headphones,
  LoaderCircle,
  Mic,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Square,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import {
  createOriginalProcessing,
  formatDuration,
  getChapter,
  type ChatMessage,
  type GuideResult,
  type ReviewSession,
  type StoryProcessingResult,
} from '@/lib/life-book';
import { cn } from '@/lib/utils';

interface StoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialChapterId?: string;
  onReady: (session: ReviewSession) => void;
}

type RecordingStatus = 'idle' | 'recording' | 'stopped';

export function StoryDialog({ open, onOpenChange, initialChapterId = 'origins', onReady }: StoryDialogProps) {
  const chapter = getChapter(initialChapterId);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [answer, setAnswer] = useState('');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [guiding, setGuiding] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [readyToSave, setReadyToSave] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState<RecordingStatus>('idle');
  const [seconds, setSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    completedRef.current = false;
    setMessages([{ role: 'assistant', content: chapter.prompts[0] }]);
    setAnswer('');
    setQuestionIndex(0);
    setGuiding(false);
    setProcessing(false);
    setReadyToSave(false);
    setNotice('');
    setError('');
    setStatus('idle');
    setSeconds(0);
    setAudioBlob(null);
    setAudioUrl(null);
  }, [open, chapter]);

  useEffect(() => {
    if (status !== 'recording') return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTo({ top: element.scrollHeight, behavior: 'smooth' });
  }, [messages, guiding]);

  useEffect(() => {
    return () => {
      if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const userMessages = messages.filter((message) => message.role === 'user');
  const userCharacters = userMessages.reduce((total, message) => total + message.content.replace(/\s/g, '').length, 0);
  const canOrganize = userMessages.length > 0;
  const showReadyHint = readyToSave || (userMessages.length >= 4 && userCharacters >= 250);

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const startRecording = async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('当前浏览器不支持录音，仍可以用文字记录您的讲述。');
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
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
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
      setError(name === 'NotAllowedError' ? '麦克风权限未开启，您也可以继续用文字讲述。' : '暂时无法使用麦克风，请检查设备或改用文字。');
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
      if (!completedRef.current && userMessages.length > 0 && !processing) {
        const shouldClose = window.confirm('这段讲述还没有整理确认，确定暂时离开吗？已输入的内容不会进入故事库。');
        if (!shouldClose) return;
      }
    }
    onOpenChange(nextOpen);
  };

  const changeQuestion = () => {
    const nextIndex = (questionIndex + 1) % chapter.prompts.length;
    const nextQuestion = chapter.prompts[nextIndex];
    setQuestionIndex(nextIndex);
    setMessages((current) => [...current, { role: 'assistant', content: nextQuestion }]);
    setNotice('已换成预设问题，之前讲述的内容都保留着。');
    setError('');
  };

  const sendAnswer = async () => {
    const content = answer.trim();
    if (!content || guiding || processing) return;
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content }];
    setMessages(nextMessages);
    setAnswer('');
    setGuiding(true);
    setNotice('');
    setError('');

    try {
      const response = await fetch('/api/guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chapterId: chapter.id, messages: nextMessages, questionIndex }),
      });
      if (!response.ok) throw new Error('guide request failed');
      const result = await response.json() as GuideResult;
      setMessages([...nextMessages, { role: 'assistant', content: `${result.acknowledgement}\n${result.question}` }]);
      setReadyToSave((current) => current || result.readyToSave);
      if (result.fallback) {
        const nextIndex = (questionIndex + 1) % chapter.prompts.length;
        setQuestionIndex(nextIndex);
        setNotice('已为您换成预设问题，所有回答都已保留。');
      }
    } catch {
      const nextIndex = (questionIndex + 1) % chapter.prompts.length;
      const nextQuestion = chapter.prompts[nextIndex];
      setQuestionIndex(nextIndex);
      setMessages([...nextMessages, { role: 'assistant', content: `我记下了，我们换个方向慢慢聊。\n${nextQuestion}` }]);
      setNotice('暂时使用预设问题继续，所有回答都已保留。');
    } finally {
      setGuiding(false);
    }
  };

  const organizeStory = async () => {
    if (!canOrganize || processing) return;
    const originalText = userMessages.map((message) => message.content).join('\n\n');
    setProcessing(true);
    setError('');
    let result: StoryProcessingResult;
    try {
      const response = await fetch('/api/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chapterId: chapter.id, messages }),
      });
      if (!response.ok) throw new Error('story request failed');
      result = await response.json() as StoryProcessingResult;
    } catch {
      result = createOriginalProcessing(originalText);
    }

    completedRef.current = true;
    onReady({
      chapterId: chapter.id,
      messages,
      originalText,
      processing: result,
      audioBlob,
      audioDuration: seconds,
    });
    setProcessing(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="interview-dialog" showCloseButton={false}>
        <DialogHeader className="interview-header">
          <div>
            <span className="eyebrow">{chapter.title} · {chapter.period}</span>
            <DialogTitle>慢慢说，我在听</DialogTitle>
            <DialogDescription>一次只聊一个问题。不想回答时，可以直接换一题。</DialogDescription>
          </div>
          <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)}>暂时离开</Button>
        </DialogHeader>

        <div className="interview-conversation" ref={scrollRef} aria-live="polite">
          <div className="conversation-day"><span>一段新的讲述</span></div>
          {messages.map((message, index) => (
            <div className={cn('chat-message', message.role === 'user' ? 'is-user' : 'is-assistant')} key={`${message.role}-${index}`}>
              <span className="chat-avatar">{message.role === 'user' ? '我' : '记'}</span>
              <div>
                {message.role === 'assistant' ? <small>人生本记</small> : null}
                <p>{message.content}</p>
              </div>
            </div>
          ))}
          {guiding ? (
            <div className="chat-message is-assistant">
              <span className="chat-avatar">记</span>
              <div className="chat-thinking"><LoaderCircle className="animate-spin" /> 正在想一个合适的追问…</div>
            </div>
          ) : null}
          {notice ? <div className="interview-notice"><Check />{notice}</div> : null}
          {showReadyHint ? (
            <div className="ready-hint">
              <Sparkles />
              <div><strong>这一段已经可以整理</strong><p>您也可以继续说，整理的时间由您决定。</p></div>
              <Button variant="outline" onClick={() => void organizeStory()} disabled={processing || status === 'recording'}>去整理</Button>
            </div>
          ) : null}
        </div>

        <details className="interview-recorder">
          <summary><Mic /> 同时录下原声 <span>选填 · 不会自动转写</span></summary>
          <div className="interview-recorder__body">
            <div>
              <strong>{status === 'recording' ? '正在录音' : status === 'stopped' ? '原声已录好' : '准备好就可以开始'}</strong>
              <span>{formatDuration(seconds)}</span>
            </div>
            {status === 'idle' ? <Button variant="outline" onClick={() => void startRecording()}><Mic /> 开始录音</Button> : null}
            {status === 'recording' ? <Button variant="outline" onClick={stopRecording}><Square /> 说完这一段</Button> : null}
            {status === 'stopped' ? <Button variant="ghost" onClick={resetRecording}><RotateCcw /> 重新录制</Button> : null}
            {audioUrl ? <audio controls src={audioUrl} /> : null}
            <p>录音会在确认珍藏后保存到当前浏览器；AI 只处理下方文字。</p>
          </div>
        </details>

        <div className="interview-compose">
          <label htmlFor="interview-answer">写下这一题的回答</label>
          <Textarea
            id="interview-answer"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            placeholder="想到哪里就写到哪里，不需要组织得很完整……"
            rows={3}
            disabled={guiding || processing}
            onKeyDown={(event) => {
              if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                event.preventDefault();
                void sendAnswer();
              }
            }}
          />
          <div className="compose-bottom">
            <span>已讲述 {userMessages.length} 轮 · {userCharacters} 字</span>
            <Button className="primary-button" onClick={() => void sendAnswer()} disabled={!answer.trim() || guiding || processing}>
              {guiding ? '请稍等' : '说完这一题'} <Send />
            </Button>
          </div>
        </div>

        {error ? <div className="form-error" role="alert"><CircleAlert />{error}</div> : null}
        <div className="interview-footer">
          <Button type="button" variant="ghost" onClick={changeQuestion} disabled={guiding || processing}><RefreshCw /> 换个问题</Button>
          <div>
            <span><Headphones /> 原始讲述会单独保留</span>
            <Button type="button" className="primary-button" onClick={() => void organizeStory()} disabled={!canOrganize || guiding || processing || status === 'recording'}>
              {processing ? <><LoaderCircle className="animate-spin" /> 正在抽取、整理并核查…</> : <>整理这段故事 <ArrowRight /></>}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
