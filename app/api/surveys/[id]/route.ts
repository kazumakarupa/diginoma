import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isDevDemo, DEMO_SURVEYS, DEMO_STORE } from '@/lib/demo-data';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (isDevDemo) {
    const survey = DEMO_SURVEYS.find((s) => s.id === id);
    if (!survey) {
      return NextResponse.json({ error: 'Survey not found' }, { status: 404 });
    }
    return NextResponse.json({ ...survey, stores: DEMO_STORE });
  }

  const supabase = await createClient();

  const { data: survey, error } = await supabase
    .from('surveys')
    .select('*, stores(*)')
    .eq('id', id)
    .single();

  if (error || !survey) {
    return NextResponse.json({ error: 'Survey not found' }, { status: 404 });
  }

  return NextResponse.json(survey);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (isDevDemo) {
    const body = await request.json();
    return NextResponse.json({ id, ...body, updated_at: new Date().toISOString() });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();

  const { data: survey, error } = await supabase
    .from('surveys')
    .update({
      title: body.title,
      questions: body.questions,
      design: body.design,
      keywords: body.keywords,
      min_chars: body.min_chars,
      max_chars: body.max_chars,
      redirect_url: body.redirect_url,
      is_active: body.is_active,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(survey);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (isDevDemo) {
    return NextResponse.json({ success: true });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { error } = await supabase.from('surveys').delete().eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
