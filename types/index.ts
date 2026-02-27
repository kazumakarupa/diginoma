export interface Store {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  category: string | null;
  address: string | null;
  keywords: string[];
  logo_url: string | null;
  created_at: string;
}

export interface SurveyQuestion {
  id: string;
  type: 'single' | 'multiple' | 'text';
  label: string;
  required: boolean;
  options?: string[];
  maxSelect?: number;
  useForReview?: boolean;
}

export interface SurveyDesign {
  logoUrl?: string;
  headerBg?: string;
  headerText?: string;
  buttonColor?: string;
  fontFamily?: string;
}

export interface Survey {
  id: string;
  store_id: string;
  title: string;
  questions: SurveyQuestion[];
  design: SurveyDesign;
  keywords: string[];
  min_chars: number;
  max_chars: number;
  is_active: boolean;
  redirect_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SurveyResponse {
  id: string;
  survey_id: string;
  answers: Record<string, string | string[]>;
  language: string;
  generated_review: string | null;
  posted_to_google: boolean;
  created_at: string;
}

export interface GenerateReviewRequest {
  surveyId: string;
  answers: Record<string, string | string[]>;
  language: string;
  storeName: string;
  storeDescription: string;
  keywords: string[];
  minChars: number;
  maxChars: number;
}

export interface GenerateReviewResponse {
  review: string;
  responseId: string;
}

export interface DashboardStats {
  totalResponses: number;
  totalReviews: number;
  googleClicks: number;
  dailyResponses: { date: string; count: number }[];
}
