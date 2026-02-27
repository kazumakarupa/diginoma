'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import SurveyBuilder from '@/components/survey/SurveyBuilder';

export default function NewSurveyPage() {
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  async function handleSave(data: Parameters<typeof SurveyBuilder>[0] extends { onSave: (d: infer T) => unknown } ? T : never) {
    setSaving(true);
    const res = await fetch('/api/surveys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      router.push('/surveys');
    }
    setSaving(false);
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">新規アンケート作成</h1>
      <SurveyBuilder onSave={handleSave} saving={saving} />
    </div>
  );
}
