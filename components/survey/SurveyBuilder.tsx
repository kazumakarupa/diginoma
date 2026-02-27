'use client';

import { useState } from 'react';
import type { SurveyQuestion, SurveyDesign } from '@/types';

interface SurveyBuilderProps {
  initialTitle?: string;
  initialQuestions?: SurveyQuestion[];
  initialDesign?: SurveyDesign;
  initialKeywords?: string[];
  initialMinChars?: number;
  initialMaxChars?: number;
  initialRedirectUrl?: string;
  onSave: (data: {
    title: string;
    questions: SurveyQuestion[];
    design: SurveyDesign;
    keywords: string[];
    min_chars: number;
    max_chars: number;
    redirect_url: string;
  }) => Promise<void>;
  saving: boolean;
}

export default function SurveyBuilder({
  initialTitle = '',
  initialQuestions = [],
  initialDesign = {},
  initialKeywords = [],
  initialMinChars = 150,
  initialMaxChars = 300,
  initialRedirectUrl = '',
  onSave,
  saving,
}: SurveyBuilderProps) {
  const [title, setTitle] = useState(initialTitle);
  const [questions, setQuestions] = useState<SurveyQuestion[]>(initialQuestions);
  const [design, setDesign] = useState<SurveyDesign>({
    headerBg: '#FF6B35',
    headerText: '#FFFFFF',
    buttonColor: '#FF6B35',
    fontFamily: 'Noto Sans JP',
    ...initialDesign,
  });
  const [keywords, setKeywords] = useState(initialKeywords.join(', '));
  const [minChars, setMinChars] = useState(initialMinChars);
  const [maxChars, setMaxChars] = useState(initialMaxChars);
  const [redirectUrl, setRedirectUrl] = useState(initialRedirectUrl);

  function addQuestion(type: SurveyQuestion['type']) {
    const newQ: SurveyQuestion = {
      id: `q${Date.now()}`,
      type,
      label: '',
      required: true,
      ...(type !== 'text' ? { options: [''] } : {}),
      ...(type === 'multiple' ? { maxSelect: 3 } : {}),
      ...(type === 'text' ? { useForReview: true } : {}),
    };
    setQuestions([...questions, newQ]);
  }

  function updateQuestion(index: number, updates: Partial<SurveyQuestion>) {
    const updated = [...questions];
    updated[index] = { ...updated[index], ...updates };
    setQuestions(updated);
  }

  function removeQuestion(index: number) {
    setQuestions(questions.filter((_, i) => i !== index));
  }

  function addOption(qIndex: number) {
    const q = questions[qIndex];
    if (q.options) {
      updateQuestion(qIndex, { options: [...q.options, ''] });
    }
  }

  function updateOption(qIndex: number, oIndex: number, value: string) {
    const q = questions[qIndex];
    if (q.options) {
      const opts = [...q.options];
      opts[oIndex] = value;
      updateQuestion(qIndex, { options: opts });
    }
  }

  function removeOption(qIndex: number, oIndex: number) {
    const q = questions[qIndex];
    if (q.options && q.options.length > 1) {
      updateQuestion(qIndex, {
        options: q.options.filter((_, i) => i !== oIndex),
      });
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      title,
      questions,
      design,
      keywords: keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      min_chars: minChars,
      max_chars: maxChars,
      redirect_url: redirectUrl,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">基本情報</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              アンケートタイトル <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition text-gray-900"
              placeholder="例: ご来店アンケート"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                口コミ最小文字数
              </label>
              <input
                type="number"
                value={minChars}
                onChange={(e) => setMinChars(Number(e.target.value))}
                min={50}
                max={500}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                口コミ最大文字数
              </label>
              <input
                type="number"
                value={maxChars}
                onChange={(e) => setMaxChars(Number(e.target.value))}
                min={100}
                max={1000}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition text-gray-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              キーワード
            </label>
            <input
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition text-gray-900"
              placeholder="カンマ区切り（例: 山梨, うなぎ）"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Googleレビュー投稿URL
            </label>
            <input
              type="url"
              value={redirectUrl}
              onChange={(e) => setRedirectUrl(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition text-gray-900"
              placeholder="https://search.google.com/local/writereview?placeid=..."
            />
          </div>
        </div>
      </div>

      {/* Questions */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">質問設定</h2>

        {questions.map((q, qIndex) => (
          <div
            key={q.id}
            className="border border-gray-200 rounded-lg p-4 mb-4"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">
                Q{qIndex + 1} ・{' '}
                {q.type === 'single'
                  ? '単一選択'
                  : q.type === 'multiple'
                  ? '複数選択'
                  : '自由記述'}
              </span>
              <button
                type="button"
                onClick={() => removeQuestion(qIndex)}
                className="text-red-400 hover:text-red-600 text-sm"
              >
                削除
              </button>
            </div>

            <input
              type="text"
              value={q.label}
              onChange={(e) => updateQuestion(qIndex, { label: e.target.value })}
              placeholder="質問文を入力"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 text-sm focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none text-gray-900"
            />

            <div className="flex items-center gap-4 mb-3">
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={q.required}
                  onChange={(e) =>
                    updateQuestion(qIndex, { required: e.target.checked })
                  }
                  className="accent-[#FF6B35]"
                />
                必須
              </label>

              {q.type === 'multiple' && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>最大選択数:</span>
                  <input
                    type="number"
                    value={q.maxSelect || 3}
                    onChange={(e) =>
                      updateQuestion(qIndex, {
                        maxSelect: Number(e.target.value),
                      })
                    }
                    min={1}
                    max={20}
                    className="w-16 px-2 py-1 border border-gray-300 rounded text-sm text-gray-900"
                  />
                </div>
              )}

              {q.type === 'text' && (
                <label className="flex items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={q.useForReview ?? false}
                    onChange={(e) =>
                      updateQuestion(qIndex, { useForReview: e.target.checked })
                    }
                    className="accent-[#FF6B35]"
                  />
                  口コミ生成に使用
                </label>
              )}
            </div>

            {/* Options for single/multiple */}
            {(q.type === 'single' || q.type === 'multiple') && q.options && (
              <div className="space-y-2">
                {q.options.map((opt, oIndex) => (
                  <div key={oIndex} className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 w-6">
                      {oIndex + 1}.
                    </span>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) =>
                        updateOption(qIndex, oIndex, e.target.value)
                      }
                      placeholder="選択肢を入力"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none text-gray-900"
                    />
                    <button
                      type="button"
                      onClick={() => removeOption(qIndex, oIndex)}
                      className="text-gray-400 hover:text-red-500 text-sm"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addOption(qIndex)}
                  className="text-sm text-[#FF6B35] hover:underline"
                >
                  + 選択肢を追加
                </button>
              </div>
            )}
          </div>
        ))}

        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={() => addQuestion('single')}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition text-gray-700"
          >
            + 単一選択
          </button>
          <button
            type="button"
            onClick={() => addQuestion('multiple')}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition text-gray-700"
          >
            + 複数選択
          </button>
          <button
            type="button"
            onClick={() => addQuestion('text')}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition text-gray-700"
          >
            + 自由記述
          </button>
        </div>
      </div>

      {/* Design */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">デザイン設定</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ヘッダー背景色
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={design.headerBg || '#FF6B35'}
                onChange={(e) =>
                  setDesign({ ...design, headerBg: e.target.value })
                }
                className="w-10 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={design.headerBg || '#FF6B35'}
                onChange={(e) =>
                  setDesign({ ...design, headerBg: e.target.value })
                }
                className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm text-gray-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ヘッダー文字色
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={design.headerText || '#FFFFFF'}
                onChange={(e) =>
                  setDesign({ ...design, headerText: e.target.value })
                }
                className="w-10 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={design.headerText || '#FFFFFF'}
                onChange={(e) =>
                  setDesign({ ...design, headerText: e.target.value })
                }
                className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm text-gray-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ボタン色
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={design.buttonColor || '#FF6B35'}
                onChange={(e) =>
                  setDesign({ ...design, buttonColor: e.target.value })
                }
                className="w-10 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={design.buttonColor || '#FF6B35'}
                onChange={(e) =>
                  setDesign({ ...design, buttonColor: e.target.value })
                }
                className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm text-gray-900"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={saving || !title || questions.length === 0}
        className="w-full py-3 bg-[#FF6B35] text-white rounded-lg font-medium hover:bg-[#E55A2B] transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {saving ? '保存中...' : '保存する'}
      </button>
    </form>
  );
}
