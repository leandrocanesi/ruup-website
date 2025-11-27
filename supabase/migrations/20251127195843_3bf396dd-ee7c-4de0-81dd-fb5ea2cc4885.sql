-- Data migration: Update company_size for 3 early survey responses

-- 1. Raquel Passos Education → 2 a 9 colaboradores
UPDATE validation_survey_responses 
SET company_size = '2 a 9 colaboradores'
WHERE id = '0674171d-cd69-493d-996c-a6b69e2312c3';

-- 2. weefor → 10 a 49 colaboradores
UPDATE validation_survey_responses 
SET company_size = '10 a 49 colaboradores'
WHERE id = '3a718d6f-c051-4004-85d4-b40a33cc6c8c';

-- 3. Grupo Caju → mais de 500 colaboradores
UPDATE validation_survey_responses 
SET company_size = 'mais de 500 colaboradores'
WHERE id = '9e55be11-9b40-4fb6-9c0d-8a9279643e3d';