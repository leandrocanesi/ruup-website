-- Recriar a view com os valores corretos do formulário
CREATE OR REPLACE VIEW validation_survey_stats AS
SELECT 
    COUNT(*) as total_responses,
    -- Frequência de uso
    COUNT(*) FILTER (WHERE data_usage_frequency = 'Diariamente') as daily_users,
    COUNT(*) FILTER (WHERE data_usage_frequency = 'Semanalmente') as weekly_users,
    COUNT(*) FILTER (WHERE data_usage_frequency = 'Mensalmente') as monthly_users,
    COUNT(*) FILTER (WHERE data_usage_frequency = 'Raramente') as rarely_users,
    -- Clareza sobre o negócio
    COUNT(*) FILTER (WHERE business_clarity = 'Sim') as clear_business,
    COUNT(*) FILTER (WHERE business_clarity = 'Parcialmente') as partial_clarity,
    COUNT(*) FILTER (WHERE business_clarity = 'Não') as no_clarity,
    -- Impacto médio
    ROUND(AVG(lack_organization_impact), 1) as avg_organization_impact,
    -- Relevância
    COUNT(*) FILTER (WHERE service_relevance = 'Muito relevante') as very_relevant,
    COUNT(*) FILTER (WHERE service_relevance = 'Relevante') as relevant,
    COUNT(*) FILTER (WHERE service_relevance = 'Pouco relevante') as low_relevant,
    COUNT(*) FILTER (WHERE service_relevance = 'Não relevante') as not_relevant,
    -- Formato de entrega
    COUNT(*) FILTER (WHERE delivery_format_preference = 'Projeto pontual') as pontual_preference,
    COUNT(*) FILTER (WHERE delivery_format_preference = 'Serviço contínuo') as continuous_preference,
    
    -- Faixas de orçamento - CORRIGIDAS
    COUNT(*) FILTER (WHERE budget_range = 'até R$ 1000') as budget_up_to_1k,
    COUNT(*) FILTER (WHERE budget_range = 'R$ 1.000-5.000') as budget_1k_5k,
    COUNT(*) FILTER (WHERE budget_range = 'R$ 5.000-10.000') as budget_5k_10k,
    COUNT(*) FILTER (WHERE budget_range = 'R$10.000-15.000') as budget_10k_15k,
    COUNT(*) FILTER (WHERE budget_range = 'R$15.000-20.000') as budget_15k_20k,
    COUNT(*) FILTER (WHERE budget_range = 'mais de R$ 20.000') as budget_above_20k,
    
    -- Organização
    COUNT(*) FILTER (WHERE data_organization_level = 'Muito organizados') as very_organized,
    COUNT(*) FILTER (WHERE data_organization_level = 'Parcialmente organizados') as partially_organized,
    COUNT(*) FILTER (WHERE data_organization_level = 'Muito dispersos') as very_dispersed,
    -- Booleanos
    COUNT(*) FILTER (WHERE can_refer_others = true) as can_refer,
    COUNT(*) FILTER (WHERE stay_informed = true) as wants_updates,
    -- Funções
    COUNT(*) FILTER (WHERE role = 'Proprietário/Sócio') as role_owner,
    COUNT(*) FILTER (WHERE role = 'Diretor(a)') as role_director,
    COUNT(*) FILTER (WHERE role = 'Gerente') as role_manager,
    COUNT(*) FILTER (WHERE role = 'Coordenador(a)') as role_coordinator,
    COUNT(*) FILTER (WHERE role = 'Analista') as role_analyst,
    COUNT(*) FILTER (WHERE role = 'Assistente') as role_assistant,
    COUNT(*) FILTER (WHERE role = 'Outro') as role_other,
    -- Setores
    COUNT(*) FILTER (WHERE sector = 'Tecnologia') as sector_tech,
    COUNT(*) FILTER (WHERE sector = 'Serviços') as sector_services,
    COUNT(*) FILTER (WHERE sector = 'Indústria') as sector_industry,
    COUNT(*) FILTER (WHERE sector = 'Comércio') as sector_commerce,
    COUNT(*) FILTER (WHERE sector = 'Saúde') as sector_health,
    COUNT(*) FILTER (WHERE sector = 'Educação') as sector_education,
    COUNT(*) FILTER (WHERE sector = 'Financeiro') as sector_finance,
    COUNT(*) FILTER (WHERE sector = 'Agronegócio') as sector_agro,
    COUNT(*) FILTER (WHERE sector = 'Outro') as sector_other,
    -- Porte da empresa
    COUNT(*) FILTER (WHERE company_size = 'até 1 colaborador') as size_1,
    COUNT(*) FILTER (WHERE company_size = '2 a 9 colaboradores') as size_2_9,
    COUNT(*) FILTER (WHERE company_size = '10 a 49 colaboradores') as size_10_49,
    COUNT(*) FILTER (WHERE company_size = '50 a 249 colaboradores') as size_50_249,
    COUNT(*) FILTER (WHERE company_size = '250 a 499 colaboradores') as size_250_499,
    COUNT(*) FILTER (WHERE company_size = 'mais de 500 colaboradores') as size_500_plus,
    -- Externos
    COUNT(*) FILTER (WHERE external_solution_sought = true) as sought_external_solution,
    COUNT(*) FILTER (WHERE internal_collaboration_available = true) as has_internal_collaborator
FROM validation_survey_responses;