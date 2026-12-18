-- Evaliene Complete Production Schema (Supabase / PostgreSQL)
-- Covers:
-- 1. Auth & SaaS Accounts: profiles, credit_wallets, payment_orders (DOKU & Midtrans)
-- 2. Grading Core: assignments, rubrics, submissions, rubric_scores, grades, grading_jobs, audit_logs
-- 3. Storage bucket: student-submissions
-- 4. Row Level Security (RLS) & auto-profile trigger

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. PROFILES (Educators & Students)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'educator' CHECK (role IN ('educator', 'student', 'admin')),
  institution TEXT,
  student_id_number TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. CREDIT WALLETS & SUBSCRIPTIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.credit_wallets (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL DEFAULT 'free' CHECK (plan_id IN ('free', 'pro', 'team', 'institution')),
  monthly_quota INTEGER NOT NULL DEFAULT 120,
  monthly_used INTEGER NOT NULL DEFAULT 0,
  period_resets_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
  payg_credits INTEGER NOT NULL DEFAULT 0,
  payg_expires_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile + starter wallet on Supabase Auth user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'educator')
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.credit_wallets (user_id, plan_id, monthly_quota)
  VALUES (NEW.id, 'free', 120)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 3. PAYMENT ORDERS (DOKU & Midtrans)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.payment_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  institution TEXT,
  plan_id TEXT NOT NULL CHECK (plan_id IN ('free', 'pro', 'team', 'payg', 'institution')),
  billing_cycle TEXT NOT NULL DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'annual', 'one_time')),
  amount_idr INTEGER NOT NULL,
  provider TEXT NOT NULL DEFAULT 'doku' CHECK (provider IN ('doku', 'midtrans')),
  payment_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'expired', 'refunded')),
  paid_at TIMESTAMPTZ,
  raw_webhook JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payment_orders_email ON public.payment_orders (buyer_email);
CREATE INDEX IF NOT EXISTS idx_payment_orders_status ON public.payment_orders (status);

-- ============================================================================
-- 4. ASSIGNMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  educator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  course_code TEXT NOT NULL DEFAULT 'GENERAL',
  title TEXT NOT NULL,
  description TEXT,
  question TEXT,
  soal_esai TEXT,
  reference_context TEXT,
  context_grounding TEXT,
  model TEXT DEFAULT 'openai/gpt-oss-120b',
  llm_provider TEXT DEFAULT 'groq',
  llm_model TEXT DEFAULT 'openai/gpt-oss-120b',
  due_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assignments_educator ON public.assignments (educator_id);

-- ============================================================================
-- 5. RUBRICS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.rubrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  aspect_name TEXT NOT NULL,
  aspect TEXT,
  weight NUMERIC(5,2) NOT NULL DEFAULT 100,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rubrics_assignment ON public.rubrics (assignment_id);

-- ============================================================================
-- 6. SUBMISSIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  student_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  nim TEXT NOT NULL,
  student_name TEXT NOT NULL,
  file_path TEXT,
  raw_answer_text TEXT,
  answer_text TEXT,
  ai_score NUMERIC(5,2),
  final_score NUMERIC(5,2),
  status TEXT NOT NULL DEFAULT 'Pending',
  cot_log JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submissions_assignment ON public.submissions (assignment_id);
CREATE INDEX IF NOT EXISTS idx_submissions_nim ON public.submissions (nim);

-- ============================================================================
-- 7. RUBRIC SCORES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.rubric_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  aspect_name TEXT NOT NULL,
  score NUMERIC(6,2) NOT NULL DEFAULT 0,
  feedback_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rubric_scores_submission ON public.rubric_scores (submission_id);

-- ============================================================================
-- 8. GRADES (Holistic + Final Override Record)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.grades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID UNIQUE NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  ai_holistic_score NUMERIC(5,2),
  ai_holistic_feedback TEXT,
  ai_rubric_breakdown JSONB,
  ai_weighted_total NUMERIC(5,2),
  ai_reasoning TEXT,
  ai_provider TEXT,
  ai_model TEXT,
  final_score NUMERIC(5,2),
  final_feedback TEXT,
  is_overridden BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 9. GRADING JOBS (Async Worker Queue)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.grading_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
  attempt INTEGER NOT NULL DEFAULT 0,
  error TEXT,
  run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_at TIMESTAMPTZ,
  locked_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_grading_jobs_status_run_at ON public.grading_jobs (status, run_at);

-- ============================================================================
-- 10. AUDIT LOGS (Permanent Accreditation & Override Trail)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  previous_score NUMERIC(5,2),
  new_score NUMERIC(5,2),
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_submission ON public.audit_logs (submission_id);

-- ============================================================================
-- 11. STORAGE BUCKET
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('student-submissions', 'student-submissions', FALSE)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 12. ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rubrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rubric_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grading_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Users can read & update their own profile
CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Users can read their own wallet & payment orders
CREATE POLICY "Users read own wallet" ON public.credit_wallets
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users read own orders" ON public.payment_orders
  FOR SELECT USING (auth.uid() = user_id);

-- Educators manage their own assignments & rubrics
CREATE POLICY "Educators manage own assignments" ON public.assignments
  FOR ALL USING (auth.uid() = educator_id);
CREATE POLICY "Educators manage own rubrics" ON public.rubrics
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.assignments a
      WHERE a.id = assignment_id AND a.educator_id = auth.uid()
    )
  );
