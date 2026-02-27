'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { Survey } from '@/types';

export default function SurveysPage() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/surveys')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setSurveys(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">アンケート管理</h1>
        <Link
          href="/surveys/new"
          className="px-5 py-2.5 bg-[#FF6B35] text-white rounded-lg font-medium hover:bg-[#E55A2B] transition text-sm"
        >
          + 新規作成
        </Link>
      </div>

      {surveys.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <p className="text-gray-500 mb-4">アンケートがまだありません</p>
          <Link
            href="/surveys/new"
            className="inline-block px-5 py-2.5 bg-[#FF6B35] text-white rounded-lg font-medium hover:bg-[#E55A2B] transition text-sm"
          >
            最初のアンケートを作成
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {surveys.map((survey) => (
            <div
              key={survey.id}
              className="bg-white rounded-xl shadow-sm p-6 flex items-center justify-between"
            >
              <div>
                <h3 className="font-semibold text-gray-800">{survey.title}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  質問数: {survey.questions.length} ・
                  ステータス:{' '}
                  <span
                    className={
                      survey.is_active ? 'text-green-600' : 'text-gray-400'
                    }
                  >
                    {survey.is_active ? '公開中' : '非公開'}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/surveys/${survey.id}/results`}
                  className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  回答
                </Link>
                <Link
                  href={`/surveys/${survey.id}/qr`}
                  className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  QR
                </Link>
                <Link
                  href={`/surveys/${survey.id}/edit`}
                  className="px-3 py-1.5 text-sm text-[#FF6B35] hover:text-[#E55A2B] border border-[#FF6B35] rounded-lg hover:bg-orange-50 transition"
                >
                  編集
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
