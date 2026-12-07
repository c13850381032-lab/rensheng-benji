export type ViewKey = 'home' | 'chapters' | 'stories' | 'book';

export interface Chapter {
  id: string;
  title: string;
  period: string;
  description: string;
  prompt: string;
  color: string;
  softColor: string;
}

export interface Story {
  id: string;
  title: string;
  chapterId: string;
  year: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  photo?: string;
  audioId?: string;
  duration?: number;
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'childhood',
    title: '童年时光',
    period: '生命的最初',
    description: '老家的街巷、儿时的伙伴，还有那些简单却快乐的时光。',
    prompt: '小时候，家里最让您安心的是什么？',
    color: '#B96D48',
    softColor: '#F3E4D8',
  },
  {
    id: 'school',
    title: '求学岁月',
    period: '求知与成长',
    description: '课堂、老师、同窗，以及第一次看见更大世界的心情。',
    prompt: '哪位老师或同学，至今仍在您的记忆里？',
    color: '#7A8452',
    softColor: '#EAEBDD',
  },
  {
    id: 'work',
    title: '奋斗年华',
    period: '热爱与担当',
    description: '第一份工作、一路的选择，和用双手建立起来的生活。',
    prompt: '第一份工作中，哪件事让您最有成就感？',
    color: '#4F746C',
    softColor: '#DFE9E4',
  },
  {
    id: 'family',
    title: '家庭故事',
    period: '相伴与牵挂',
    description: '相遇、相守、柴米油盐，和一家人围坐在一起的寻常幸福。',
    prompt: '家里哪一道菜，藏着最多的回忆？',
    color: '#A35F5B',
    softColor: '#F1E1DE',
  },
  {
    id: 'turning',
    title: '难忘时刻',
    period: '岁月的转折',
    description: '那些改变人生方向的选择、挑战，以及走过风雨后的自己。',
    prompt: '人生里哪一次选择，让您至今感到庆幸？',
    color: '#8B7049',
    softColor: '#EEE7D9',
  },
  {
    id: 'wisdom',
    title: '人生感悟',
    period: '写给未来',
    description: '走过岁月才懂得的道理，和想留给晚辈的心里话。',
    prompt: '如果给年轻时的自己一句话，您会说什么？',
    color: '#5D647D',
    softColor: '#E4E5EC',
  },
];

export const PROMPTS = CHAPTERS.flatMap((chapter) => [
  { chapterId: chapter.id, text: chapter.prompt },
  ...({
    childhood: ['您儿时最喜欢玩什么？那时常和谁在一起？'],
    school: ['还记得第一天上学吗？那天的天气和心情怎么样？'],
    work: ['您是怎样学会自己最重要的那门手艺的？'],
    family: ['一家人最难忘的一次团聚，是在什么时候？'],
    turning: ['哪段不容易的日子，现在愿意笑着讲起了？'],
    wisdom: ['您希望孩子们一直记得家里的哪一种品质？'],
  } as Record<string, string[]>)[chapter.id].map((text) => ({ chapterId: chapter.id, text })),
]);

export const DEFAULT_STORIES: Story[] = [
  {
    id: 'osmanthus-summer',
    title: '桂花树下的夏天',
    chapterId: 'childhood',
    year: '1962',
    content: '老屋门前有一棵桂花树。夏天的傍晚，母亲把竹床搬到树下，我们兄妹几个躺着数星星。她摇着蒲扇，讲那些听过许多遍的故事。晚风一吹，桂花落在竹床上，香得很。那时候不懂什么叫幸福，只觉得一家人在一起，夜再长也不害怕。',
    createdAt: '2025-01-12T08:00:00.000Z',
    updatedAt: '2025-01-12T08:00:00.000Z',
  },
  {
    id: 'first-classroom',
    title: '第一次站上讲台',
    chapterId: 'work',
    year: '1978',
    content: '第一次站上讲台，我的手心全是汗。四十多个孩子望着我，我把准备好的话忘了一半。下课时，一个扎羊角辫的小姑娘跑来塞给我一颗水果糖，说老师明天见。那颗糖我一直没舍得吃。后来我在那间教室站了三十年，明白了被孩子信任，是教师最珍贵的礼物。',
    createdAt: '2025-01-18T08:00:00.000Z',
    updatedAt: '2025-01-18T08:00:00.000Z',
  },
  {
    id: 'family-photo',
    title: '全家福里的笑声',
    chapterId: 'family',
    year: '1995',
    content: '那张全家福拍了三次。第一次小外孙躲到椅子后面，第二次老伴忘了看镜头，第三次摄影师刚要按快门，不知道谁说了一句“今晚吃饺子”，大家都笑了。照片里的我们没有一个人坐得端正，却是我最喜欢的一张。日子就是这样，热闹一点，才像一个家。',
    createdAt: '2025-02-02T08:00:00.000Z',
    updatedAt: '2025-02-02T08:00:00.000Z',
  },
  {
    id: 'letter-to-children',
    title: '想对孩子们说',
    chapterId: 'wisdom',
    year: '2025',
    content: '不用总急着赶路，累了就回家吃顿饭。人这一辈子，名利会过去，认真做过的事、真心待过的人会留下来。对身边的人多一些耐心，对自己也一样。我和你爸最大的心愿，不是你们多有出息，而是你们平安、诚实，心里有热爱，也有人可以说说话。',
    createdAt: '2025-02-08T08:00:00.000Z',
    updatedAt: '2025-02-08T08:00:00.000Z',
  },
];

export function getChapter(chapterId: string): Chapter {
  return CHAPTERS.find((chapter) => chapter.id === chapterId) ?? CHAPTERS[0];
}

export function formatDuration(totalSeconds = 0): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
