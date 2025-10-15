import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { 
  getAllMonths, 
  getAllQuarters, 
  getAllSemesters,
  getMonthDateRange,
  getQuarterDateRange,
  getSemesterDateRange
} from "@/lib/kpi-calculations";

export type PeriodType = 'monthly' | 'quarterly' | 'semester';

export interface VolumeData {
  period: string;
  clientCount: number;
  projectCount: number;
  isFuture: boolean;
}

export const useClientProjectVolume = (
  year: number,
  periodType: PeriodType
) => {
  return useQuery({
    queryKey: ["client-project-volume", year, periodType],
    queryFn: async () => {
      const results: VolumeData[] = [];

      let periods: string[] = [];
      let getRangeFn: (period: any, year: number) => { start: Date; end: Date };

      if (periodType === 'monthly') {
        periods = getAllMonths();
        getRangeFn = (month: string, year: number) => 
          getMonthDateRange(getAllMonths().indexOf(month), year);
      } else if (periodType === 'quarterly') {
        periods = getAllQuarters();
        getRangeFn = getQuarterDateRange;
      } else {
        periods = getAllSemesters();
        getRangeFn = getSemesterDateRange;
      }

      for (const period of periods) {
        const { start, end } = getRangeFn(period as any, year);
        const startStr = format(start, 'yyyy-MM-dd');
        const endStr = format(end, 'yyyy-MM-dd');

        const now = new Date();
        const isFuture = start > now;

        // Contar clientes únicos que tiveram receita no período
        const { data: revenues } = await supabase
          .from("revenues")
          .select("client_id")
          .gte("due_date", startStr)
          .lte("due_date", endStr);

        const uniqueClients = new Set(revenues?.map(r => r.client_id));
        const clientCount = uniqueClients.size;

        // Contar projetos ativos no período
        const { data: projects } = await supabase
          .from("projects")
          .select("id, start_date, end_date, status")
          .or(`start_date.lte.${endStr},start_date.is.null`)
          .or(`end_date.gte.${startStr},end_date.is.null,status.eq.active`);

        const projectCount = projects?.length || 0;

        results.push({
          period,
          clientCount,
          projectCount,
          isFuture,
        });
      }

      return results;
    },
    staleTime: 5 * 60 * 1000,
  });
};
