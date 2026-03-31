-- 1. Fix leads table: Replace public SELECT policy with admin-only
DROP POLICY IF EXISTS "Allow admin users to view leads" ON public.leads;
CREATE POLICY "Admin users can view leads"
  ON public.leads FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  );

-- 2. Fix validation_survey_stats view: recreate without SECURITY DEFINER
DROP VIEW IF EXISTS public.validation_survey_stats;
CREATE VIEW public.validation_survey_stats WITH (security_invoker = true) AS
SELECT
  count(*) AS total_responses,
  count(*) FILTER (WHERE role = 'Proprietário/Sócio') AS role_owner,
  count(*) FILTER (WHERE role = 'Diretor(a)') AS role_director,
  count(*) FILTER (WHERE role = 'Gerente') AS role_manager,
  count(*) FILTER (WHERE role = 'Coordenador(a)') AS role_coordinator,
  count(*) FILTER (WHERE role = 'Analista') AS role_analyst,
  count(*) FILTER (WHERE role = 'Assistente') AS role_assistant,
  count(*) FILTER (WHERE role = 'Outro') AS role_other,
  count(*) FILTER (WHERE sector = 'Tecnologia') AS sector_tech,
  count(*) FILTER (WHERE sector = 'Serviços') AS sector_services,
  count(*) FILTER (WHERE sector = 'Indústria') AS sector_industry,
  count(*) FILTER (WHERE sector = 'Comércio') AS sector_commerce,
  count(*) FILTER (WHERE sector = 'Saúde') AS sector_health,
  count(*) FILTER (WHERE sector = 'Educação') AS sector_education,
  count(*) FILTER (WHERE sector = 'Finanças') AS sector_finance,
  count(*) FILTER (WHERE sector = 'Agronegócio') AS sector_agro,
  count(*) FILTER (WHERE sector = 'Outro') AS sector_other,
  count(*) FILTER (WHERE company_size = '1 (só eu)') AS size_1,
  count(*) FILTER (WHERE company_size = '2–9') AS size_2_9,
  count(*) FILTER (WHERE company_size = '10–49') AS size_10_49,
  count(*) FILTER (WHERE company_size = '50–249') AS size_50_249,
  count(*) FILTER (WHERE company_size = '250–499') AS size_250_499,
  count(*) FILTER (WHERE company_size = '500+') AS size_500_plus,
  count(*) FILTER (WHERE data_usage_frequency = 'Diariamente') AS daily_users,
  count(*) FILTER (WHERE data_usage_frequency = 'Semanalmente') AS weekly_users,
  count(*) FILTER (WHERE data_usage_frequency = 'Mensalmente') AS monthly_users,
  count(*) FILTER (WHERE data_usage_frequency = 'Raramente') AS rarely_users,
  count(*) FILTER (WHERE business_clarity = 'Sim, com clareza') AS clear_business,
  count(*) FILTER (WHERE business_clarity = 'Parcialmente') AS partial_clarity,
  count(*) FILTER (WHERE business_clarity = 'Não') AS no_clarity,
  avg(lack_organization_impact) AS avg_organization_impact,
  count(*) FILTER (WHERE service_relevance = 'Muito relevante') AS very_relevant,
  count(*) FILTER (WHERE service_relevance = 'Relevante') AS relevant,
  count(*) FILTER (WHERE service_relevance = 'Pouco relevante') AS low_relevant,
  count(*) FILTER (WHERE service_relevance = 'Não relevante') AS not_relevant,
  count(*) FILTER (WHERE delivery_format_preference = 'Pontual') AS pontual_preference,
  count(*) FILTER (WHERE delivery_format_preference = 'Contínuo') AS continuous_preference,
  count(*) FILTER (WHERE data_organization_level = 'Bem organizados') AS very_organized,
  count(*) FILTER (WHERE data_organization_level = 'Parcialmente organizados') AS partially_organized,
  count(*) FILTER (WHERE data_organization_level = 'Muito dispersos') AS very_dispersed,
  count(*) FILTER (WHERE budget_range = 'Até R$ 1.000') AS budget_up_to_1k,
  count(*) FILTER (WHERE budget_range = 'R$ 1.000 – R$ 5.000') AS budget_1k_5k,
  count(*) FILTER (WHERE budget_range = 'R$ 5.000 – R$ 10.000') AS budget_5k_10k,
  count(*) FILTER (WHERE budget_range = 'R$ 10.000 – R$ 15.000') AS budget_10k_15k,
  count(*) FILTER (WHERE budget_range = 'R$ 15.000 – R$ 20.000') AS budget_15k_20k,
  count(*) FILTER (WHERE budget_range = 'Acima de R$ 20.000') AS budget_above_20k,
  count(*) FILTER (WHERE external_solution_sought = true) AS sought_external_solution,
  count(*) FILTER (WHERE internal_collaboration_available = true) AS has_internal_collaborator,
  count(*) FILTER (WHERE can_refer_others = true) AS can_refer,
  count(*) FILTER (WHERE stay_informed = true) AS wants_updates
FROM public.validation_survey_responses;