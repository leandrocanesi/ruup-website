-- Criar enum para status de usuário
CREATE TYPE user_status AS ENUM (
  'pending_verification',
  'verified',
  'approved',
  'suspended'
);

-- Criar tabela de gestão de usuários
CREATE TABLE user_management (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  status user_status NOT NULL DEFAULT 'pending_verification',
  approved_by UUID REFERENCES auth.users(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  suspended_at TIMESTAMP WITH TIME ZONE,
  suspended_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  last_sign_in_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id)
);

-- Trigger para criar registro automaticamente quando usuário se registra
CREATE OR REPLACE FUNCTION handle_new_user_registration()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_management (user_id, email, status, last_sign_in_at)
  VALUES (
    NEW.id, 
    NEW.email,
    CASE 
      WHEN NEW.email_confirmed_at IS NOT NULL THEN 'verified'::user_status
      ELSE 'pending_verification'::user_status
    END,
    NEW.last_sign_in_at
  )
  ON CONFLICT (user_id) DO UPDATE
  SET last_sign_in_at = NEW.last_sign_in_at;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Criar trigger
CREATE TRIGGER on_auth_user_registered
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user_registration();

-- Atualizar status quando email for confirmado
CREATE OR REPLACE FUNCTION update_user_status_on_confirmation()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND OLD.email_confirmed_at IS NULL THEN
    UPDATE public.user_management
    SET status = 'verified'::user_status
    WHERE user_id = NEW.id AND status = 'pending_verification'::user_status;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_email_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  WHEN (NEW.email_confirmed_at IS NOT NULL AND OLD.email_confirmed_at IS NULL)
  EXECUTE FUNCTION update_user_status_on_confirmation();

-- RLS Policies
ALTER TABLE user_management ENABLE ROW LEVEL SECURITY;

-- Admin pode ver todos os usuários
CREATE POLICY "Admin users can view all user management"
ON user_management FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM admin_users
    WHERE admin_users.user_id = auth.uid()
  )
);

-- Admin pode atualizar status dos usuários
CREATE POLICY "Admin users can update user management"
ON user_management FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM admin_users
    WHERE admin_users.user_id = auth.uid()
  )
);