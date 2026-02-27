import type { Survey, SurveyResponse, DashboardStats } from '@/types';

export const isDevDemo = !process.env.NEXT_PUBLIC_SUPABASE_URL;

export const DEMO_STORE = {
  id: 'demo-store-001',
  user_id: 'demo-user-001',
  name: 'うなぎ 川亭',
  description: '山梨県の老舗うなぎ専門店。創業50年の伝統の味。',
  category: 'restaurant',
  address: '山梨県甲府市丸の内1-2-3',
  keywords: ['山梨', 'うなぎ', '老舗'],
  logo_url: null,
  created_at: new Date().toISOString(),
};

export const DEMO_SURVEYS: Survey[] = [
  {
    id: 'demo-survey-001',
    store_id: 'demo-store-001',
    title: 'ご来店アンケート',
    questions: [
      {
        id: 'q1',
        type: 'single',
        label: 'ご来店のきっかけはなんですか？',
        required: true,
        options: [
          'Googleマップを見てきた',
          'SNSを見てきた',
          '知人・友人から',
          '以前から気になっていた',
          '予約サイト',
          'その他',
        ],
      },
      {
        id: 'q2',
        type: 'multiple',
        label: 'ご利用内容を教えてください',
        required: true,
        maxSelect: 3,
        options: ['うな重', '白焼き', 'ひつまぶし', 'コース料理', 'お持ち帰り', 'その他'],
      },
      {
        id: 'q3',
        type: 'text',
        label: '自由にご感想をお聞かせください',
        required: false,
        useForReview: true,
      },
    ],
    design: {
      headerBg: '#FF6B35',
      headerText: '#FFFFFF',
      buttonColor: '#FF6B35',
      fontFamily: 'Noto Sans JP',
    },
    keywords: ['山梨', 'うなぎ'],
    min_chars: 150,
    max_chars: 300,
    is_active: true,
    redirect_url: 'https://search.google.com/local/writereview?placeid=DEMO',
    created_at: '2026-02-20T10:00:00Z',
    updated_at: '2026-02-25T14:30:00Z',
  },
  {
    id: 'demo-survey-002',
    store_id: 'demo-store-001',
    title: 'お持ち帰りアンケート',
    questions: [
      {
        id: 'q1',
        type: 'single',
        label: 'お持ち帰りの満足度を教えてください',
        required: true,
        options: ['とても満足', '満足', '普通', 'やや不満', '不満'],
      },
    ],
    design: { headerBg: '#FF6B35', headerText: '#FFFFFF', buttonColor: '#FF6B35' },
    keywords: ['山梨', 'うなぎ', 'テイクアウト'],
    min_chars: 100,
    max_chars: 200,
    is_active: false,
    redirect_url: null,
    created_at: '2026-02-15T09:00:00Z',
    updated_at: '2026-02-15T09:00:00Z',
  },
];

export const DEMO_RESPONSES: SurveyResponse[] = [
  {
    id: 'demo-resp-001',
    survey_id: 'demo-survey-001',
    answers: { q1: 'Googleマップを見てきた', q2: ['うな重', '白焼き'], q3: 'とても美味しかったです！' },
    language: 'ja',
    generated_review: '先日、山梨県にある「うなぎ 川亭」に初めて訪れました。Googleマップで評判が良かったので気になっていたのですが、期待以上の体験でした。うな重と白焼きを注文しましたが、どちらも素晴らしい味わい。特にうな重は、ふっくらとした身と香ばしいタレの相性が抜群でした。老舗ならではの丁寧な仕事を感じる一品で、また訪れたいと思います。',
    posted_to_google: true,
    created_at: '2026-02-26T12:00:00Z',
  },
  {
    id: 'demo-resp-002',
    survey_id: 'demo-survey-001',
    answers: { q1: 'SNSを見てきた', q2: ['ひつまぶし'], q3: '' },
    language: 'ja',
    generated_review: 'SNSで話題になっていた山梨の「うなぎ 川亭」さんに行ってきました。ひつまぶしを頂きましたが、薬味を変えながら楽しめるのが最高でした。出汁をかけてお茶漬け風にするのが特におすすめです。',
    posted_to_google: false,
    created_at: '2026-02-25T15:30:00Z',
  },
  {
    id: 'demo-resp-003',
    survey_id: 'demo-survey-001',
    answers: { q1: '知人・友人から', q2: ['コース料理'] },
    language: 'en',
    generated_review: null,
    posted_to_google: false,
    created_at: '2026-02-24T18:00:00Z',
  },
];

export function getDemoStats(): DashboardStats {
  const dailyResponses = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dailyResponses.push({
      date: d.toISOString().split('T')[0],
      count: Math.floor(Math.random() * 8) + 1,
    });
  }

  return {
    totalResponses: 47,
    totalReviews: 38,
    googleClicks: 24,
    dailyResponses,
  };
}
