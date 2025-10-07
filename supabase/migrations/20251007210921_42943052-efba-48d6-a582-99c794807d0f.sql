-- Corrigir receitas com payment_date preenchida mas status ainda "Planejado"
UPDATE revenues 
SET status = 'Pago' 
WHERE payment_date IS NOT NULL 
AND status = 'Planejado';

-- Corrigir despesas com payment_date preenchida mas status ainda "Planejado"
UPDATE expenses 
SET status = 'Pago' 
WHERE payment_date IS NOT NULL 
AND status = 'Planejado';