-- Create projects table
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(name, client_id)
);

-- Enable RLS on projects
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- RLS policies for projects
CREATE POLICY "Admin users can view projects"
  ON public.projects FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

CREATE POLICY "Admin users can insert projects"
  ON public.projects FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

CREATE POLICY "Admin users can update projects"
  ON public.projects FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

CREATE POLICY "Admin users can delete projects"
  ON public.projects FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  ));

-- Add project_id and group_id to revenues
ALTER TABLE public.revenues 
  ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS group_id UUID;

-- Add project_id and group_id to expenses
ALTER TABLE public.expenses 
  ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS group_id UUID;

-- Create trigger for projects updated_at
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert existing projects based on current data
INSERT INTO public.projects (name, client_id, status, created_at) 
VALUES
  ('Alta Mogiana', (SELECT id FROM public.clients WHERE name = 'Motivarte' LIMIT 1), 'completed', NOW()),
  ('Mercado Livre', (SELECT id FROM public.clients WHERE name = 'Ginga' LIMIT 1), 'completed', NOW()),
  ('Friboi', (SELECT id FROM public.clients WHERE name = 'Ginga' LIMIT 1), 'completed', NOW()),
  ('TEAlliance', (SELECT id FROM public.clients WHERE name = 'TEAlliance' LIMIT 1), 'active', NOW()),
  ('Votorantim', (SELECT id FROM public.clients WHERE name = 'Motivarte' LIMIT 1), 'completed', NOW()),
  ('Inpasa', (SELECT id FROM public.clients WHERE name = 'Motivarte' LIMIT 1), 'completed', NOW()),
  ('Sinop', (SELECT id FROM public.clients WHERE name = 'Motivarte' LIMIT 1), 'completed', NOW()),
  ('Balsas', (SELECT id FROM public.clients WHERE name = 'Motivarte' LIMIT 1), 'completed', NOW())
ON CONFLICT (name, client_id) DO NOTHING;

-- Migrate existing revenues to use project_id
UPDATE public.revenues r
SET project_id = p.id
FROM public.projects p
WHERE r.project = 'Alta Mogiana' AND p.name = 'Alta Mogiana';

UPDATE public.revenues r
SET project_id = p.id
FROM public.projects p
WHERE r.project = 'Mercado Livre' AND p.name = 'Mercado Livre';

UPDATE public.revenues r
SET project_id = p.id
FROM public.projects p
WHERE r.project = 'Friboi' AND p.name = 'Friboi';

UPDATE public.revenues r
SET project_id = p.id
FROM public.projects p
WHERE r.project = 'TEAlliance' AND p.name = 'TEAlliance';

UPDATE public.revenues r
SET project_id = p.id
FROM public.projects p
WHERE r.project LIKE 'Votorantim%' AND p.name = 'Votorantim';

UPDATE public.revenues r
SET project_id = p.id
FROM public.projects p
WHERE r.project LIKE '%Inpasa%' AND p.name = 'Inpasa';