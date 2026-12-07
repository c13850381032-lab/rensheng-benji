export type ViewKey = 'home' | 'chapters' | 'stories' | 'book' | 'settings';

export interface Chapter {
  id: string;
  title: string;
  period: string;
  description: string;
  prompt: string;
  prompts: [string, string, string, string];
  color: string;
  softColor: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface InformationExtraction {
  people: string[];
  places: string[];
  time_clues: string[];
  key_events: string[];
  asr_suspects: string[];
}

export interface StoryDraft {
  title: string;
  body: string;
  summary: string;
  year: string;
  tags: string[];
  uncertainties: string[];
}

export interface FactVerification {
  faithfulness_score: number;
  extra_uncertainties: string[];
}

export interface StoryAnalysis {
  source: 'ai' | 'original';
  extraction: InformationExtraction;
  verification: FactVerification;
  uncertainties: string[];
}

export interface StoryProcessingResult extends StoryAnalysis {
  step1: InformationExtraction;
  step2: StoryDraft;
  step3: FactVerification;
}

export interface GuideResult {
  acknowledgement: string;
  question: string;
  readyToSave: boolean;
  fallback?: boolean;
}

export interface ReviewSession {
  chapterId: string;
  messages: ChatMessage[];
  originalText: string;
  processing: StoryProcessingResult;
  audioBlob: Blob | null;
  audioDuration: number;
}

export interface Story {
  id: string;
  title: string;
  chapterId: string;
  year: string;
  content: string;
  originalText: string;
  createdAt: string;
  updatedAt: string;
  photo?: string;
  audioId?: string;
  duration?: number;
  analysis?: StoryAnalysis;
  isDemo?: boolean;
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'origins',
    title: '我的来处',
    period: '家乡、名字与家人',
    description: '从故乡的样貌、名字的由来，聊到最早陪伴我们的家人。',
    prompt: '您小时候住的地方，是什么样子的？',
    prompts: ['您小时候住的地方，是什么样子的？', '您的名字是谁取的，有什么故事吗？', '小时候家里有哪些人？您最想先聊谁？', '家里有没有一直记到现在的规矩或习惯？'],
    color: '#9A674D',
    softColor: '#F1E3D8',
  },
  {
    id: 'childhood',
    title: '童年时光',
    period: '游戏、味道与小伙伴',
    description: '儿时的游戏、熟悉的味道，和那些简单却快乐的时光。',
    prompt: '小时候，您最喜欢玩什么？',
    prompts: ['小时候，您最喜欢玩什么？', '有没有一道菜，让您一吃就想起小时候？', '您记得最要好的小伙伴吗？', '童年里，有哪一天一直留在您的记忆中？'],
    color: '#B96D48',
    softColor: '#F3E4D8',
  },
  {
    id: 'school',
    title: '求学与成长',
    period: '老师、课堂与少年心事',
    description: '课堂、老师、少年时的愿望，以及课堂之外学到的事。',
    prompt: '您第一次去上学，是怎样的情景？',
    prompts: ['您第一次去上学，是怎样的情景？', '哪位老师让您至今难忘？', '那时您有什么愿望？后来有没有变化？', '在学校之外，谁教会了您一件重要的事？'],
    color: '#7A8452',
    softColor: '#EAEBDD',
  },
  {
    id: 'work',
    title: '工作与奋斗',
    period: '第一份工作与人生选择',
    description: '最初谋生的经历、一路的选择，和想要感谢的人。',
    prompt: '您的第一份工作，是怎么找到的？',
    prompts: ['您的第一份工作，是怎么找到的？', '刚开始工作的时候，最不容易的是什么？', '有没有一位同事或师傅，您特别想感谢？', '回头看，哪次选择对您影响最大？'],
    color: '#4F746C',
    softColor: '#DFE9E4',
  },
  {
    id: 'relationships',
    title: '相遇与相伴',
    period: '重要的人与珍贵的感情',
    description: '不必限定关系，只聊一位在生命里留下温度的人。',
    prompt: '您愿意聊聊生命中一位重要的人吗？',
    prompts: ['您愿意聊聊生命中一位重要的人吗？', '您和这位重要的人，是怎样认识的？', '有什么一起经历的事情，您到现在还记得？', '这些年，您对相伴有了怎样的理解？'],
    color: '#A35F5B',
    softColor: '#F1E1DE',
  },
  {
    id: 'family',
    title: '成家与养育',
    period: '家的变化与代际记忆',
    description: '关于家、照顾与牵挂，也可以从任何真实的家庭经历说起。',
    prompt: '您记得自己第一次有了一个家的感觉吗？',
    prompts: ['您记得自己第一次有了一个家的感觉吗？', '家里有没有一件让大家笑到现在的事？', '您愿意聊聊养育孩子，或照顾家人的经历吗？', '您最希望家人记住哪一种家庭习惯？'],
    color: '#A27355',
    softColor: '#EFE4DA',
  },
  {
    id: 'turning',
    title: '岁月与转折',
    period: '迁徙、改变与走过的路',
    description: '生活地点的变化、难忘的转折，以及支持自己走来的力量。',
    prompt: '这些年，您搬过家或换过生活的地方吗？',
    prompts: ['这些年，您搬过家或换过生活的地方吗？', '哪一次生活变化，您印象最深？', '您愿意聊一段不容易、但后来走过来的日子吗？不想谈也可以。', '在人生的转折里，是什么支持着您？'],
    color: '#8B7049',
    softColor: '#EEE7D9',
  },
  {
    id: 'skills',
    title: '拿手的本事',
    period: '技艺、经验与生活智慧',
    description: '一门手艺、一种生活经验，都是值得教给晚辈的财富。',
    prompt: '有什么本事，是您特别愿意教给晚辈的？',
    prompts: ['有什么本事，是您特别愿意教给晚辈的？', '这门本事，您当年是跟谁学的？', '如果从第一步教起，应该怎么做？', '做这件事时，有什么小窍门或需要注意的地方？'],
    color: '#56755B',
    softColor: '#E1E9DE',
  },
  {
    id: 'present',
    title: '如今的日子',
    period: '爱好、老友与日常快乐',
    description: '此刻的日常、喜欢的事情，和最近让心里一亮的小事。',
    prompt: '现在的一天，您最喜欢哪个时刻？',
    prompts: ['现在的一天，您最喜欢哪个时刻？', '退休或生活节奏变化后，您发现了什么新乐趣？', '现在您常和谁来往，有什么共同的爱好？', '最近，有没有一件小事让您觉得开心？'],
    color: '#5D747E',
    softColor: '#E0E8EA',
  },
  {
    id: 'legacy',
    title: '留给家人的话',
    period: '愿望、感悟与未来来信',
    description: '写下最珍惜的事、未讲完的故事，和想留给晚辈的话。',
    prompt: '如果给家人留一句话，您最想说什么？',
    prompts: ['如果给家人留一句话，您最想说什么？', '回头看，您最珍惜的是什么？', '还有什么故事，是您希望我们一起补进来的？', '您希望晚辈如何理解您这一生？'],
    color: '#5D647D',
    softColor: '#E4E5EC',
  },
];

export const PROMPTS = CHAPTERS.flatMap((chapter) =>
  chapter.prompts.map((text) => ({ chapterId: chapter.id, text })),
);

export const DEFAULT_STORIES: Story[] = [];

export const DEMO_STORIES: Story[] = [
  {
    id: 'demo-origin-courtyard',
    title: '老家的院子',
    chapterId: 'origins',
    year: '',
    content: '我小时候住在一个小院子里，进门有一口大水缸。夏天把西瓜放进去镇着，晚饭后一家人搬竹椅坐在院里乘凉。母亲总爱把第二天的衣服提前叠好，父亲出门前会检查院门有没有关好。这些习惯很平常，我到现在还记得。',
    originalText: '我小时候住在一个小院子里，进门有一口大水缸。夏天把西瓜放进去镇着，晚饭后一家人搬竹椅坐在院里乘凉。母亲总爱把第二天的衣服提前叠好，父亲出门前会检查院门有没有关好。这些习惯很平常，我到现在还记得。',
    createdAt: '2026-01-01T08:00:00.000Z',
    updatedAt: '2026-01-01T08:00:00.000Z',
    isDemo: true,
    analysis: {
      source: 'original',
      extraction: { people: [], places: [], time_clues: [], key_events: [], asr_suspects: [] },
      verification: { faithfulness_score: 100, extra_uncertainties: [] },
      uncertainties: [],
    },
  },
  {
    id: 'demo-skill-dumplings',
    title: '包饺子的小窍门',
    chapterId: 'skills',
    year: '',
    content: '我包饺子是跟母亲学的。她说调馅不要一次把水加完，要分几次慢慢搅，馅才容易上劲。擀皮的时候中间留厚一点，边缘薄一些，煮的时候不容易破。我教家里晚辈时，也让他们先少放一点馅，熟练了再增加。',
    originalText: '我包饺子是跟母亲学的。她说调馅不要一次把水加完，要分几次慢慢搅，馅才容易上劲。擀皮的时候中间留厚一点，边缘薄一些，煮的时候不容易破。我教家里晚辈时，也让他们先少放一点馅，熟练了再增加。',
    createdAt: '2026-01-01T08:10:00.000Z',
    updatedAt: '2026-01-01T08:10:00.000Z',
    isDemo: true,
    analysis: {
      source: 'original',
      extraction: { people: [], places: [], time_clues: [], key_events: [], asr_suspects: [] },
      verification: { faithfulness_score: 100, extra_uncertainties: [] },
      uncertainties: [],
    },
  },
];

export const EMPTY_EXTRACTION: InformationExtraction = {
  people: [],
  places: [],
  time_clues: [],
  key_events: [],
  asr_suspects: [],
};

export function createOriginalProcessing(originalText: string): StoryProcessingResult {
  const extraction = { ...EMPTY_EXTRACTION };
  const verification: FactVerification = { faithfulness_score: 100, extra_uncertainties: [] };
  return {
    source: 'original',
    step1: extraction,
    step2: {
      title: '',
      body: originalText,
      summary: originalText.length > 100 ? `${originalText.slice(0, 100)}…` : originalText,
      year: '',
      tags: [],
      uncertainties: [],
    },
    step3: verification,
    extraction,
    verification,
    uncertainties: [],
  };
}

export function getChapter(chapterId: string): Chapter {
  return CHAPTERS.find((chapter) => chapter.id === chapterId) ?? CHAPTERS[0];
}

export function formatDuration(totalSeconds = 0): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
