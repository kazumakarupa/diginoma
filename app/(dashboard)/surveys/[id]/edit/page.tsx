'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import SurveyBuilder from '@/components/survey/SurveyBuilder';
import type { Survey } from '@/types';

export default function EditSurveyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch(`/api/surveys/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setSurvey(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  async function handleSave(data: Record<string, unknown>) {
    setSaving(true);
    const res = await fetch(`/api/surveys/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      router.push('/surveys');
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">アンケートが見つかりません</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">アンケート編集</h1>
      <SurveyBuilder
        initialTitle={survey.title}
        initialQuestions={survey.questions}
        initialDesign={survey.design}
        initialKeywords={survey.keywords}
        initialMinChars={survey.min_chars}
        initialMaxChars={survey.max_chars}
        initialRedirectUrl={survey.redirect_url || ''}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
}
