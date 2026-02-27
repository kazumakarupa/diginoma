import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isDevDemo, DEMO_SURVEYS } from '@/lib/demo-data';

export async function GET() {
  if (isDevDemo) {
    return NextResponse.json(DEMO_SURVEYS);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: store } = await supabase
    .from('stores')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (!store) {
    return NextResponse.json({ error: 'Store not found' }, { status: 404 });
  }

  const { data: surveys, error } = await supabase
    .from('surveys')
    .select('*')
    .eq('store_id', store.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(surveys);
}

export async function POST(request: NextRequest) {
  if (isDevDemo) {
    const body = await request.json();
    return NextResponse.json({
      id: `demo-survey-${Date.now()}`,
      store_id: 'demo-store-001',
      ...body,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: store } = await supabase
    .from('stores')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (!store) {
    return NextResponse.json({ error: 'Store not found' }, { status: 404 });
  }

  const body = await request.json();

  const { data: survey, error } = await supabase
    .from('surveys')
    .insert({
      store_id: store.id,
      title: body.title,
      questions: body.questions || [],
      design: body.design || {},
      keywords: body.keywords || [],
      min_chars: body.min_chars || 150,
      max_chars: body.max_chars || 300,
      redirect_url: body.redirect_url || null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(survey);
}
