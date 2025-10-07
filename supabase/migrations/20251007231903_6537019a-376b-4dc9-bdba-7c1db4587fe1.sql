-- Approve main admin user gabriella.lima@ruup.com.br
UPDATE user_management 
SET 
  status = 'approved'::user_status,
  approved_at = now(),
  approved_by = user_id
WHERE email = 'gabriella.lima@ruup.com.br';