-- Add company_size column to validation_survey_responses table
ALTER TABLE validation_survey_responses 
ADD COLUMN company_size TEXT;