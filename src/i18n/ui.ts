// UI 文案字典(界面固定文字)。新增界面文字在这里加一对中英即可,组件不硬编码。
export const languages = { en: 'English', zh: '中文' } as const;
export const defaultLang = 'en' as const;
export type Lang = keyof typeof languages;

export const ui = {
  en: {
    'nav.home': 'Home',
    'nav.resume': 'Resume',
    'nav.algorithms': 'Algorithms',
    'nav.contact': 'Contact',
    'site.tagline': 'Audio AI Algorithm Engineer',
    'resume.download': 'Download PDF',
    'resume.experience': 'Experience',
    'resume.skills': 'Skills',
    'resume.education': 'Education',
    'algorithms.title': 'Algorithm Demos',
    'algorithms.intro': 'Pre-rendered before/after samples and detection results.',
    'algorithms.viewDetail': 'View detail',
    'algorithms.back': 'Back to all algorithms',
    'demo.before': 'Before',
    'demo.after': 'After',
    'demo.toggleAB': 'A / B toggle',
    'demo.play': 'Play',
    'demo.events': 'Detected events',
    'demo.noJsHint': 'Enable JavaScript for waveform and interactive timeline; audio still plays without it.',
    'home.viewResume': 'View resume',
    'home.viewAlgorithms': 'Explore algorithms',
  },
  zh: {
    'nav.home': '首页',
    'nav.resume': '简历',
    'nav.algorithms': '算法演示',
    'nav.contact': '联系',
    'site.tagline': '音频 AI 算法工程师',
    'resume.download': '下载 PDF',
    'resume.experience': '工作经历',
    'resume.skills': '技能',
    'resume.education': '教育经历',
    'algorithms.title': '算法演示',
    'algorithms.intro': '预渲染的处理前/后样本与检测结果。',
    'algorithms.viewDetail': '查看详情',
    'algorithms.back': '返回算法列表',
    'demo.before': '处理前',
    'demo.after': '处理后',
    'demo.toggleAB': 'A / B 切换',
    'demo.play': '播放',
    'demo.events': '检测事件',
    'demo.noJsHint': '开启 JavaScript 可看波形与交互时间轴;关闭时音频仍可播放。',
    'home.viewResume': '查看简历',
    'home.viewAlgorithms': '浏览算法',
  },
} as const;

export type UIKey = keyof (typeof ui)['en'];
