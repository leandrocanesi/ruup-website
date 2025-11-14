import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useValidationSurveyStats = () => {
  return useQuery({
    queryKey: ["validation-survey-stats"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("validation_survey_stats")
        .select("*")
        .maybeSingle();
      
      if (error) throw error;
      return data as any;
    },
  });
};
