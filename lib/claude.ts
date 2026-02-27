import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

interface GenerateReviewParams {
  storeName: string;
  storeDescription: string;
  answersText: string;
  language: string;
  keywords: string[];
  minChars: number;
  maxChars: number;
}

export async function generateReview({
  storeName,
  storeDescription,
  answersText,
  language,
  keywords,
  minChars,
  maxChars,
}: GenerateReviewParams): Promise<string> {
  const prompt = `あなたは飲食店のお客様です。以下の情報をもとに、Googleマップに投稿する自然な口コミを書いてください。

店舗名: ${storeName}
店舗情報: ${storeDescription}
回答内容: ${answersText}

必須条件：
- ${language}で書く（日本語以外の場合は該当言語で）
- ${minChars}〜${maxChars}文字
- 以下のキーワードを自然に1つ含める: ${keywords.join(', ')}
- ステマにならないよう自然な表現で
- 実際に体験した内容として書く
- 口コミ文章のみ出力（前置き・説明不要）`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });

  const textBlock = message.content.find((block) => block.type === 'text');
  return textBlock?.text ?? '';
}
