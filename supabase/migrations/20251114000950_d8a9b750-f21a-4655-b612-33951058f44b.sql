-- Criar tabela para respostas da pesquisa de validação
CREATE TABLE validation_survey_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  
  -- Seção 1: Informações iniciais
  name TEXT,
  company TEXT,
  role TEXT NOT NULL,
  role_other TEXT,
  sector TEXT NOT NULL,
  sector_other TEXT,
  
  -- Seção 2: Diagnóstico do problema
  data_types_accessed TEXT NOT NULL,
  data_usage_frequency TEXT NOT NULL,
  business_clarity TEXT NOT NULL,
  data_reading_obstacles TEXT NOT NULL,
  tools_used TEXT[] NOT NULL,
  tools_other TEXT,
  
  -- Seção 3: Validação da dor & urgência
  lack_organization_impact INTEGER NOT NULL CHECK (lack_organization_impact >= 0 AND lack_organization_impact <= 10),
  external_solution_sought BOOLEAN NOT NULL,
  external_solution_description TEXT,
  resolution_obstacles TEXT NOT NULL,
  
  -- Seção 4: Teste da solução
  service_relevance TEXT NOT NULL,
  delivery_format_preference TEXT NOT NULL,
  delivery_format_other TEXT,
  priorities TEXT[] NOT NULL,
  priorities_other TEXT,
  
  -- Seção 5: Maturidade & prontidão
  data_organization_level TEXT NOT NULL,
  internal_collaboration_available BOOLEAN NOT NULL,
  internal_collaborator_role TEXT,
  
  -- Seção 6: Disposição de compra
  budget_range TEXT NOT NULL,
  can_refer_others BOOLEAN NOT NULL,
  referral_contacts TEXT,
  
  -- Seção 7: Encerramento
  stay_informed BOOLEAN NOT NULL,
  contact_phone TEXT
);

-- Habilitar RLS
ALTER TABLE validation_survey_responses ENABLE ROW LEVEL SECURITY;

-- Política para permitir INSERT público (qualquer pessoa pode responder)
CREATE POLICY "Anyone can submit validation survey"
ON validation_survey_responses
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Política para admin visualizar respostas
CREATE POLICY "Admin users can view validation survey responses"
ON validation_survey_responses
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM admin_users
    WHERE admin_users.user_id = auth.uid()
  )
);

-- Criar view para estatísticas agregadas
CREATE OR REPLACE VIEW validation_survey_stats AS
SELECT
  COUNT(*) as total_responses,
  
  -- Frequência de uso de dados
  COUNT(*) FILTER (WHERE data_usage_frequency = 'Diariamente') as daily_users,
  COUNT(*) FILTER (WHERE data_usage_frequency = 'Semanalmente') as weekly_users,
  COUNT(*) FILTER (WHERE data_usage_frequency = 'Mensalmente') as monthly_users,
  COUNT(*) FILTER (WHERE data_usage_frequency = 'Raramente') as rarely_users,
  
  -- Clareza sobre o negócio
  COUNT(*) FILTER (WHERE business_clarity = 'Sim') as clear_business,
  COUNT(*) FILTER (WHERE business_clarity = 'Parcialmente') as partial_clarity,
  COUNT(*) FILTER (WHERE business_clarity = 'Não') as no_clarity,
  
  -- Impacto médio da desorganização (0-10)
  ROUND(AVG(lack_organization_impact), 1) as avg_organization_impact,
  
  -- Relevância do serviço
  COUNT(*) FILTER (WHERE service_relevance = 'Muito relevante') as very_relevant,
  COUNT(*) FILTER (WHERE service_relevance = 'Relevante') as relevant,
  COUNT(*) FILTER (WHERE service_relevance = 'Pouco relevante') as low_relevant,
  COUNT(*) FILTER (WHERE service_relevance = 'Não relevante') as not_relevant,
  
  -- Preferência de formato
  COUNT(*) FILTER (WHERE delivery_format_preference LIKE '%Projeto pontual%') as pontual_preference,
  COUNT(*) FILTER (WHERE delivery_format_preference LIKE '%Serviço contínuo%') as continuous_preference,
  
  -- Faixas de orçamento
  COUNT(*) FILTER (WHERE budget_range = 'até R$ 1000') as budget_up_to_1k,
  COUNT(*) FILTER (WHERE budget_range = 'R$ 1.000-5.000') as budget_1k_5k,
  COUNT(*) FILTER (WHERE budget_range = 'R$ 5.000-10.000') as budget_5k_10k,
  COUNT(*) FILTER (WHERE budget_range = 'R$10.000-15.000') as budget_10k_15k,
  COUNT(*) FILTER (WHERE budget_range = 'R$15.000-20.000') as budget_15k_20k,
  COUNT(*) FILTER (WHERE budget_range = 'mais de R$ 20.000') as budget_above_20k,
  
  -- Nível de organização dos dados
  COUNT(*) FILTER (WHERE data_organization_level = 'Muito organizados') as very_organized,
  COUNT(*) FILTER (WHERE data_organization_level = 'Parcialmente organizados') as partially_organized,
  COUNT(*) FILTER (WHERE data_organization_level = 'Muito dispersos') as very_dispersed,
  
  -- Indicações
  COUNT(*) FILTER (WHERE can_refer_others = true) as can_refer,
  COUNT(*) FILTER (WHERE stay_informed = true) as wants_updates
  
FROM validation_survey_responses;

-- Permitir admin visualizar stats
GRANT SELECT ON validation_survey_stats TO authenticated;