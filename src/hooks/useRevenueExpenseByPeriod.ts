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

export interface PeriodData {
  period: string;
  revenue: number;
  expenses: number;
  margin: number;
}

export const useRevenueExpenseByPeriod = (
  year: number,
  periodType: PeriodType
) => {
  return useQuery({
    queryKey: ["revenue-expense-by-period", year, periodType],
    queryFn: async () => {
      const results: PeriodData[] = [];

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

        const { data: revenues } = await supabase
          .from("revenues")
          .select("amount")
          .gte("payment_date", startStr)
          .lte("payment_date", endStr)
          .eq("status", "Pago");

        const { data: expenses } = await supabase
          .from("expenses")
          .select("amount")
          .gte("payment_date", startStr)
          .lte("payment_date", endStr)
          .eq("status", "Pago");

        const totalRevenue = revenues?.reduce((sum, r) => sum + Number(r.amount), 0) || 0;
        const totalExpenses = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
        const margin = totalRevenue > 0 ? ((totalRevenue - totalExpenses) / totalRevenue) * 100 : 0;

        results.push({
          period,
          revenue: totalRevenue,
          expenses: totalExpenses,
          margin,
        });
      }

      return results;
    },
    staleTime: 5 * 60 * 1000,
  });
};
