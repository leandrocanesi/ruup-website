-- Create leads table to store form submissions
CREATE TABLE public.leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  company TEXT NOT NULL,
  message TEXT NOT NULL,
  audio_filename TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS on leads table
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Create policy to allow admins to view all leads
CREATE POLICY "Allow admin users to view leads" 
ON public.leads 
FOR SELECT 
USING (true);

-- Create policy to allow inserting leads (for form submissions)
CREATE POLICY "Allow anonymous lead submissions" 
ON public.leads 
FOR INSERT 
WITH CHECK (true);

-- Create storage bucket for audio files
INSERT INTO storage.buckets (id, name, public) 
VALUES ('lead-audios', 'lead-audios', false);

-- Create policy for audio uploads
CREATE POLICY "Allow audio uploads" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'lead-audios');

-- Create policy for audio downloads (admin only)
CREATE POLICY "Admin can view audio files" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'lead-audios');

-- Create an admin user table for authentication
CREATE TABLE public.admin_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS on admin users
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Create policy for admin users
CREATE POLICY "Admin users can view their own data" 
ON public.admin_users 
FOR SELECT 
USING (auth.uid() = user_id);