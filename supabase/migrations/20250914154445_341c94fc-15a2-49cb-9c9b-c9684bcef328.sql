-- Create product_feedbacks table
CREATE TABLE public.product_feedbacks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  adjustment_suggestion TEXT NOT NULL,
  image_urls TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.product_feedbacks ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anyone to submit feedback
CREATE POLICY "Anyone can submit product feedback" 
ON public.product_feedbacks 
FOR INSERT 
WITH CHECK (true);

-- Create policy to allow admin users to view feedback
CREATE POLICY "Admin users can view product feedback" 
ON public.product_feedbacks 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.admin_users 
    WHERE user_id = auth.uid()
  )
);

-- Create feedback-images storage bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('feedback-images', 'feedback-images', true);

-- Create storage policies for feedback images
CREATE POLICY "Anyone can upload feedback images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'feedback-images');

CREATE POLICY "Feedback images are publicly accessible" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'feedback-images');