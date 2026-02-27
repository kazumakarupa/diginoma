import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isDevDemo, DEMO_RESPONSES } from '@/lib/demo-data';

export async function GET(request: NextRequest) {
  const surveyId = request.nextUrl.searchParams.get('surveyId');

  if (!surveyId) {
    return NextResponse.json({ error: 'surveyId is required' }, { status: 400 });
  }

  if (isDevDemo) {
    const filtered = DEMO_RESPONSES.filter((r) => r.survey_id === surveyId);
    return NextResponse.json(filtered);
  }

  const supabase = await createClient();

  const { data: responses, error } = await supabase
    .from('survey_responses')
    .select('*')
    .eq('survey_id', surveyId)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(responses);
}

export async function POST(request: NextRequest) {
  if (isDevDemo) {
    const body = await request.json();
    return NextResponse.json({
      id: `demo-resp-${Date.now()}`,
      ...body,
      generated_review: null,
      posted_to_google: false,
      created_at: new Date().toISOString(),
    });
  }

  const supabase = await createClient();
  const body = await request.json();

  const { data: response, error } = await supabase
    .from('survey_responses')
    .insert({
      survey_id: body.survey_id,
      answers: body.answers,
      language: body.language || 'ja',
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(response);
}
