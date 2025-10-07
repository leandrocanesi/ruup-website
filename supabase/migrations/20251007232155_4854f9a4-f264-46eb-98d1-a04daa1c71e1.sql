-- Criar trigger para novos cadastros
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_registration();

-- Criar trigger para atualizações (atualiza last_sign_in_at)
CREATE OR REPLACE TRIGGER on_auth_user_updated
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_registration();

-- Migrar usuários existentes de auth.users para user_management
INSERT INTO public.user_management (user_id, email, status, last_sign_in_at)
SELECT 
  au.id,
  au.email,
  CASE 
    WHEN au.email_confirmed_at IS NOT NULL THEN 'verified'::user_status
    ELSE 'pending_verification'::user_status
  END,
  au.last_sign_in_at
FROM auth.users au
LEFT JOIN public.user_management um ON um.user_id = au.id
WHERE um.id IS NULL;