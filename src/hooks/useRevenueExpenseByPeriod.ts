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
  withdrawals: number;
  balance: number;
  isFuture: boolean;
  isCurrentPeriod: boolean;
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

        const now = new Date();
        const isFuture = start > now;
        const isCurrentPeriod = start <= now && end >= now;

        // Buscar receitas pagas
        const { data: revenuesPaid } = await supabase
          .from("revenues")
          .select("amount")
          .gte("payment_date", startStr)
          .lte("payment_date", endStr)
          .eq("status", "Pago");

        // Buscar receitas planejadas
        const { data: revenuesPlanned } = await supabase
          .from("revenues")
          .select("amount")
          .gte("due_date", startStr)
          .lte("due_date", endStr)
          .eq("status", "Planejado");

        // Buscar despesas pagas
        const { data: expensesPaid } = await supabase
          .from("expenses")
          .select("amount, category")
          .gte("payment_date", startStr)
          .lte("payment_date", endStr)
          .eq("status", "Pago");

        // Buscar despesas planejadas
        const { data: expensesPlanned } = await supabase
          .from("expenses")
          .select("amount, category")
          .gte("due_date", startStr)
          .lte("due_date", endStr)
          .eq("status", "Planejado");

        let totalRevenue = 0;
        let totalExpenses = 0;
        let totalWithdrawals = 0;

        if (isFuture) {
          // Usar dados planejados
          totalRevenue = revenuesPlanned?.reduce((sum, r) => sum + Number(r.amount), 0) || 0;
          totalExpenses = expensesPlanned?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
          totalWithdrawals = expensesPlanned
            ?.filter(e => e.category === 'Lucro' || e.category === 'Pró-labore')
            .reduce((sum, e) => sum + Number(e.amount), 0) || 0;
        } else if (isCurrentPeriod) {
          // Período atual: usar dados pagos + planejados
          totalRevenue = (revenuesPaid?.reduce((sum, r) => sum + Number(r.amount), 0) || 0) +
                         (revenuesPlanned?.reduce((sum, r) => sum + Number(r.amount), 0) || 0);
          totalExpenses = (expensesPaid?.reduce((sum, e) => sum + Number(e.amount), 0) || 0) +
                          (expensesPlanned?.reduce((sum, e) => sum + Number(e.amount), 0) || 0);
          totalWithdrawals = 
            (expensesPaid?.filter(e => e.category === 'Lucro' || e.category === 'Pró-labore')
              .reduce((sum, e) => sum + Number(e.amount), 0) || 0) +
            (expensesPlanned?.filter(e => e.category === 'Lucro' || e.category === 'Pró-labore')
              .reduce((sum, e) => sum + Number(e.amount), 0) || 0);
        } else {
          // Passado: usar apenas dados pagos
          totalRevenue = revenuesPaid?.reduce((sum, r) => sum + Number(r.amount), 0) || 0;
          totalExpenses = expensesPaid?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
          totalWithdrawals = expensesPaid
            ?.filter(e => e.category === 'Lucro' || e.category === 'Pró-labore')
            .reduce((sum, e) => sum + Number(e.amount), 0) || 0;
        }

        const balance = totalRevenue - totalExpenses;
        const margin = totalRevenue > 0 ? ((balance) / totalRevenue) * 100 : 0;

        results.push({
          period,
          revenue: totalRevenue,
          expenses: totalExpenses,
          margin,
          withdrawals: totalWithdrawals,
          balance,
          isFuture,
          isCurrentPeriod,
        });
      }

      return results;
    },
    staleTime: 5 * 60 * 1000,
  });
};
