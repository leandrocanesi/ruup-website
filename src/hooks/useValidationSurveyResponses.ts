import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useValidationSurveyResponses = () => {
  return useQuery({
    queryKey: ["validation-survey-responses"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("validation_survey_responses")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
  });
};
