-- Create a function to automatically add admin users after they sign up
CREATE OR REPLACE FUNCTION public.handle_new_admin_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
    approved_emails TEXT[] := ARRAY['gabriella.lima@ruup.com.br', 'admin@ruup.com.br'];
BEGIN
    -- Check if the new user's email is in the approved list
    IF NEW.email = ANY(approved_emails) THEN
        INSERT INTO public.admin_users (user_id, email)
        VALUES (NEW.id, NEW.email);
    END IF;
    
    RETURN NEW;
END;
$$;

-- Create trigger to automatically add admin users after signup
DROP TRIGGER IF EXISTS on_auth_user_created_admin ON auth.users;
CREATE TRIGGER on_auth_user_created_admin
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_admin_user();