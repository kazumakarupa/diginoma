import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { generateReview } from '@/lib/claude';
import type { GenerateReviewRequest } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: GenerateReviewRequest = await request.json();

    const {
      surveyId,
      answers,
      language,
      storeName,
      storeDescription,
      keywords,
      minChars,
      maxChars,
    } = body;

    // Format answers into text
    const answersText = Object.entries(answers)
      .map(([key, value]) => {
        if (Array.isArray(value)) return `${key}: ${value.join(', ')}`;
        return `${key}: ${value}`;
      })
      .join('\n');

    // Generate review with Claude
    const review = await generateReview({
      storeName,
      storeDescription: storeDescription || '',
      answersText,
      language,
      keywords: keywords || [],
      minChars: minChars || 150,
      maxChars: maxChars || 300,
    });

    // Save review to the response record
    const supabase = await createServiceClient();

    // Find the most recent response for this survey (just inserted)
    const { data: existingResponse } = await supabase
      .from('survey_responses')
      .select('id')
      .eq('survey_id', surveyId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    let responseId = existingResponse?.id;

    if (responseId) {
      await supabase
        .from('survey_responses')
        .update({ generated_review: review })
        .eq('id', responseId);
    } else {
      // If no response exists, create one
      const { data: newResp } = await supabase
        .from('survey_responses')
        .insert({
          survey_id: surveyId,
          answers,
          language,
          generated_review: review,
        })
        .select()
        .single();
      responseId = newResp?.id;
    }

    return NextResponse.json({ review, responseId });
  } catch (error) {
    console.error('Review generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate review' },
      { status: 500 }
    );
  }
}
