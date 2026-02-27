import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isDevDemo, getDemoStats } from '@/lib/demo-data';

export async function GET() {
  if (isDevDemo) {
    return NextResponse.json(getDemoStats());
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
    return NextResponse.json({
      totalResponses: 0,
      totalReviews: 0,
      googleClicks: 0,
      dailyResponses: [],
    });
  }

  // Get all survey IDs for this store
  const { data: surveys } = await supabase
    .from('surveys')
    .select('id')
    .eq('store_id', store.id);

  const surveyIds = surveys?.map((s) => s.id) || [];

  if (surveyIds.length === 0) {
    return NextResponse.json({
      totalResponses: 0,
      totalReviews: 0,
      googleClicks: 0,
      dailyResponses: [],
    });
  }

  // Total responses
  const { count: totalResponses } = await supabase
    .from('survey_responses')
    .select('*', { count: 'exact', head: true })
    .in('survey_id', surveyIds);

  // Total reviews generated
  const { count: totalReviews } = await supabase
    .from('survey_responses')
    .select('*', { count: 'exact', head: true })
    .in('survey_id', surveyIds)
    .not('generated_review', 'is', null);

  // Google clicks (posted_to_google)
  const { count: googleClicks } = await supabase
    .from('survey_responses')
    .select('*', { count: 'exact', head: true })
    .in('survey_id', surveyIds)
    .eq('posted_to_google', true);

  // Daily responses for the last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const { data: recentResponses } = await supabase
    .from('survey_responses')
    .select('created_at')
    .in('survey_id', surveyIds)
    .gte('created_at', sevenDaysAgo.toISOString());

  // Group by date
  const dailyMap: Record<string, number> = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dailyMap[d.toISOString().split('T')[0]] = 0;
  }

  recentResponses?.forEach((r) => {
    const date = r.created_at.split('T')[0];
    if (dailyMap[date] !== undefined) {
      dailyMap[date]++;
    }
  });

  const dailyResponses = Object.entries(dailyMap).map(([date, count]) => ({
    date,
    count,
  }));

  return NextResponse.json({
    totalResponses: totalResponses || 0,
    totalReviews: totalReviews || 0,
    googleClicks: googleClicks || 0,
    dailyResponses,
  });
}
