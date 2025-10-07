-- Adicionar gabriellancl@gmail.com à tabela admin_users
INSERT INTO public.admin_users (user_id, email)
VALUES ('0ffc4bdc-8afd-452e-a8e7-97586a5127b0', 'gabriellancl@gmail.com')
ON CONFLICT (user_id) DO NOTHING;