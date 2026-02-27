'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import type { SurveyResponse } from '@/types';

export default function SurveyResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/responses?surveyId=${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setResponses(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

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
        <h1 className="text-2xl font-bold text-gray-800">回答結果</h1>
        <Link
          href="/surveys"
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ← アンケート一覧に戻る
        </Link>
      </div>

      <p className="text-sm text-gray-500 mb-4">
        全{responses.length}件の回答
      </p>

      {responses.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <p className="text-gray-500">まだ回答がありません</p>
        </div>
      ) : (
        <div className="space-y-4">
          {responses.map((resp) => (
            <div
              key={resp.id}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500">
                  {new Date(resp.created_at).toLocaleString('ja-JP')}
                </span>
                <span className="text-xs px-2 py-1 bg-gray-100 rounded text-gray-600">
                  {resp.language.toUpperCase()}
                </span>
              </div>

              <div className="mb-3">
                <h4 className="text-sm font-medium text-gray-700 mb-1">回答内容:</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  {Object.entries(resp.answers).map(([key, value]) => (
                    <p key={key}>
                      <span className="text-gray-400">{key}:</span>{' '}
                      {Array.isArray(value) ? value.join(', ') : value}
                    </p>
                  ))}
                </div>
              </div>

              {resp.generated_review && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <h4 className="text-sm font-medium text-gray-700 mb-1">
                    生成された口コミ:
                  </h4>
                  <p className="text-sm text-gray-600 bg-orange-50 p-3 rounded-lg">
                    {resp.generated_review}
                  </p>
                </div>
              )}

              <div className="mt-2 flex items-center gap-2">
                {resp.posted_to_google && (
                  <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                    Google投稿済み
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
