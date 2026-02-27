'use client';

import { useState, useEffect, use, useCallback } from 'react';
import { getTranslations, detectLocale, supportedLocales, getLanguageLabel } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import type { Survey, Store, SurveyQuestion } from '@/types';

interface SurveyWithStore extends Survey {
  stores: Store;
}

export default function PublicSurveyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [survey, setSurvey] = useState<SurveyWithStore | null>(null);
  const [loading, setLoading] = useState(true);
  const [locale, setLocale] = useState<Locale>('ja');
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [submitting, setSubmitting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generatedReview, setGeneratedReview] = useState('');
  const [copied, setCopied] = useState(false);
  const [phase, setPhase] = useState<'form' | 'generating' | 'result'>('form');

  const { t } = getTranslations(locale);

  useEffect(() => {
    // Detect browser language
    const browserLang = navigator.language?.split('-')[0]?.toLowerCase() || 'ja';
    const detected = detectLocale(browserLang);
    setLocale(detected);

    // Fetch survey
    fetch(`/api/surveys/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.id) setSurvey(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  // Split questions into steps (one question per step, or group by 2)
  const questions = survey?.questions || [];
  const totalSteps = questions.length;

  const handleSingleSelect = useCallback((qId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
  }, []);

  const handleMultipleSelect = useCallback(
    (qId: string, value: string, maxSelect: number) => {
      setAnswers((prev) => {
        const current = (prev[qId] as string[]) || [];
        if (current.includes(value)) {
          return { ...prev, [qId]: current.filter((v) => v !== value) };
        }
        if (current.length >= maxSelect) return prev;
        return { ...prev, [qId]: [...current, value] };
      });
    },
    []
  );

  const handleTextInput = useCallback((qId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
  }, []);

  async function handleSubmit() {
    if (!survey) return;
    setSubmitting(true);

    // Save response first
    await fetch('/api/responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        survey_id: survey.id,
        answers,
        language: locale,
      }),
    });

    setPhase('generating');
    setGenerating(true);

    // Generate review
    const res = await fetch('/api/generate-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        surveyId: survey.id,
        answers,
        language: locale,
        storeName: survey.stores.name,
        storeDescription: survey.stores.description || '',
        keywords: survey.keywords || survey.stores.keywords || [],
        minChars: survey.min_chars,
        maxChars: survey.max_chars,
      }),
    });

    const data = await res.json();
    setGeneratedReview(data.review || '');
    setGenerating(false);
    setPhase('result');
    setSubmitting(false);
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(generatedReview);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleGoogleRedirect() {
    if (survey?.redirect_url) {
      window.open(survey.redirect_url, '_blank');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse text-gray-400">{t('common.loading')}</div>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">{t('common.error')}</p>
      </div>
    );
  }

  const design = survey.design || {};
  const headerBg = design.headerBg || '#FF6B35';
  const headerText = design.headerText || '#FFFFFF';
  const buttonColor = design.buttonColor || '#FF6B35';

  // Generating phase
  if (phase === 'generating') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-200 rounded-full mx-auto mb-4" style={{ borderTopColor: buttonColor, animation: 'spin 1s linear infinite' }} />
          <p className="text-gray-600">{t('survey.generating')}</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
      </div>
    );
  }

  // Result phase with generated review
  if (phase === 'result') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div
          className="py-6 px-4 text-center"
          style={{ backgroundColor: headerBg, color: headerText }}
        >
          <h1 className="text-xl font-bold">{t('survey.thankYou')}</h1>
        </div>

        <div className="max-w-md mx-auto px-4 py-8">
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="font-semibold text-gray-800 mb-3">
              {t('survey.reviewReady')}
            </h2>
            <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {generatedReview}
            </div>

            <button
              onClick={handleCopy}
              className="w-full mt-4 py-3 rounded-lg font-medium text-white transition"
              style={{ backgroundColor: buttonColor }}
            >
              {copied ? t('survey.copied') : t('survey.copyReview')}
            </button>
          </div>

          {survey.redirect_url && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <p className="text-sm text-gray-600 mb-4">
                {t('survey.postGuide')}
              </p>
              <button
                onClick={handleGoogleRedirect}
                className="w-full py-3 bg-[#4285F4] text-white rounded-lg font-medium hover:bg-[#3367D6] transition flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                {t('survey.postToGoogle')}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Form phase
  const currentQuestion: SurveyQuestion | undefined = questions[currentStep];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div
        className="py-6 px-4"
        style={{ backgroundColor: headerBg, color: headerText }}
      >
        <h1 className="text-xl font-bold text-center">{survey.title}</h1>
        {survey.stores?.name && (
          <p className="text-center text-sm mt-1 opacity-80">
            {survey.stores.name}
          </p>
        )}
      </div>

      {/* Language selector */}
      <div className="flex justify-center gap-2 py-3 bg-white border-b">
        {supportedLocales.map((l) => (
          <button
            key={l}
            onClick={() => setLocale(l)}
            className={`px-3 py-1 text-xs rounded-full transition ${
              locale === l
                ? 'text-white'
                : 'text-gray-500 bg-gray-100 hover:bg-gray-200'
            }`}
            style={locale === l ? { backgroundColor: buttonColor } : {}}
          >
            {getLanguageLabel(l)}
          </button>
        ))}
      </div>

      {/* Progress */}
      <div className="max-w-md mx-auto px-4 pt-6">
        <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
          <span>
            {t('survey.step')} {currentStep + 1} {t('survey.of')} {totalSteps}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-1.5 mb-6">
          <div
            className="h-1.5 rounded-full transition-all duration-300"
            style={{
              width: `${((currentStep + 1) / totalSteps) * 100}%`,
              backgroundColor: buttonColor,
            }}
          />
        </div>
      </div>

      {/* Question */}
      {currentQuestion && (
        <div className="max-w-md mx-auto px-4 pb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-1">
              {currentQuestion.label}
            </h2>
            <p className="text-xs text-gray-400 mb-4">
              {currentQuestion.required
                ? t('survey.required')
                : t('survey.optional')}
              {currentQuestion.type === 'multiple' &&
                currentQuestion.maxSelect &&
                ` ・ ${t('survey.selectMultiple', {
                  max: currentQuestion.maxSelect,
                })}`}
            </p>

            {/* Single select */}
            {currentQuestion.type === 'single' &&
              currentQuestion.options?.map((opt) => (
                <button
                  key={opt}
                  onClick={() =>
                    handleSingleSelect(currentQuestion.id, opt)
                  }
                  className={`w-full text-left px-4 py-3 rounded-lg mb-2 border transition text-sm ${
                    answers[currentQuestion.id] === opt
                      ? 'border-2 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  style={
                    answers[currentQuestion.id] === opt
                      ? { borderColor: buttonColor }
                      : {}
                  }
                >
                  {opt}
                </button>
              ))}

            {/* Multiple select */}
            {currentQuestion.type === 'multiple' &&
              currentQuestion.options?.map((opt) => {
                const selected = (
                  (answers[currentQuestion.id] as string[]) || []
                ).includes(opt);
                return (
                  <button
                    key={opt}
                    onClick={() =>
                      handleMultipleSelect(
                        currentQuestion.id,
                        opt,
                        currentQuestion.maxSelect || 99
                      )
                    }
                    className={`w-full text-left px-4 py-3 rounded-lg mb-2 border transition text-sm flex items-center gap-3 ${
                      selected
                        ? 'border-2 bg-orange-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    style={selected ? { borderColor: buttonColor } : {}}
                  >
                    <span
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                        selected ? 'text-white' : 'border-gray-300'
                      }`}
                      style={
                        selected
                          ? { backgroundColor: buttonColor, borderColor: buttonColor }
                          : {}
                      }
                    >
                      {selected && (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </span>
                    {opt}
                  </button>
                );
              })}

            {/* Text input */}
            {currentQuestion.type === 'text' && (
              <textarea
                value={(answers[currentQuestion.id] as string) || ''}
                onChange={(e) =>
                  handleTextInput(currentQuestion.id, e.target.value)
                }
                rows={4}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition text-sm text-gray-900"
                placeholder={t('survey.freeText')}
              />
            )}
          </div>

          {/* Navigation */}
          <div className="flex gap-3 mt-6">
            {currentStep > 0 && (
              <button
                onClick={() => setCurrentStep(currentStep - 1)}
                className="flex-1 py-3 border border-gray-300 rounded-lg font-medium text-gray-600 hover:bg-gray-50 transition"
              >
                {t('survey.prev')}
              </button>
            )}

            {currentStep < totalSteps - 1 ? (
              <button
                onClick={() => setCurrentStep(currentStep + 1)}
                disabled={
                  currentQuestion.required && !answers[currentQuestion.id]
                }
                className="flex-1 py-3 text-white rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: buttonColor }}
              >
                {t('survey.next')}
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={
                  submitting ||
                  (currentQuestion.required && !answers[currentQuestion.id])
                }
                className="flex-1 py-3 text-white rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: buttonColor }}
              >
                {submitting ? t('common.loading') : t('survey.submit')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
