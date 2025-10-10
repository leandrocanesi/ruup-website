import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DateRange } from "react-day-picker";
import { formatDateForDB } from "@/lib/utils";
import { startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";

interface FinancialSummaryCardsProps {
  selectedMonth: Date;
  filterType: 'month' | 'year' | 'future';
  customDateRange?: DateRange;
}

export function FinancialSummaryCards({ selectedMonth, filterType, customDateRange }: FinancialSummaryCardsProps) {
  let dateStart: string | undefined;
  let dateEnd: string | undefined;

  if (filterType === 'month') {
    dateStart = formatDateForDB(startOfMonth(selectedMonth));
    dateEnd = formatDateForDB(endOfMonth(selectedMonth));
  } else if (filterType === 'year') {
    dateStart = formatDateForDB(startOfYear(new Date()));
    dateEnd = formatDateForDB(endOfYear(new Date()));
  } else if (filterType === 'future') {
    dateStart = formatDateForDB(new Date());
    dateEnd = formatDateForDB(new Date(2099, 11, 31));
  } else if (customDateRange?.from && customDateRange?.to) {
    dateStart = formatDateForDB(customDateRange.from);
    dateEnd = formatDateForDB(customDateRange.to);
  }
  const { data: expenses } = useQuery({
    queryKey: ["expenses-summary", dateStart, dateEnd],
    queryFn: async () => {
      let query = supabase.from("expenses").select("*");
      
      if (dateStart) {
        query = query.gte('due_date', dateStart);
      }
      if (dateEnd) {
        query = query.lte('due_date', dateEnd);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const { data: revenues } = useQuery({
    queryKey: ["revenues-summary", dateStart, dateEnd],
    queryFn: async () => {
      let query = supabase.from("revenues").select("*");
      
      if (dateStart) {
        query = query.gte('due_date', dateStart);
      }
      if (dateEnd) {
        query = query.lte('due_date', dateEnd);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  // Receitas pagas (valor principal)
  const paidRevenues = revenues?.filter(r => r.status === "Pago").reduce((sum, r) => sum + Number(r.amount), 0) || 0;
  
  // Previsão total de receitas (pagas + planejadas)
  const forecastRevenues = revenues?.reduce((sum, r) => sum + Number(r.amount), 0) || 0;
  
  // Despesas pagas (valor principal)
  const paidExpenses = expenses?.filter(e => e.status === "Pago").reduce((sum, e) => sum + Number(e.amount), 0) || 0;
  
  // Previsão total de despesas (pagas + planejadas)
  const forecastExpenses = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
  
  // Saldo (apenas valores pagos)
  const balance = paidRevenues - paidExpenses;
  
  // Saldo previsto (receitas previstas - despesas previstas)
  const forecastBalance = forecastRevenues - forecastExpenses;
  
  // Receitas planejadas (aguardando pagamento)
  const plannedRevenues = revenues?.filter(r => r.status === "Planejado").reduce((sum, r) => sum + Number(r.amount), 0) || 0;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Receitas</CardTitle>
          <TrendingUp className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{formatCurrency(paidRevenues)}</div>
          <p className="text-xs text-muted-foreground">
            Previsão: {formatCurrency(forecastRevenues)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Despesas</CardTitle>
          <TrendingDown className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">{formatCurrency(paidExpenses)}</div>
          <p className="text-xs text-muted-foreground">
            Previsão: {formatCurrency(forecastExpenses)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Saldo</CardTitle>
          <Wallet className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
            {formatCurrency(balance)}
          </div>
          <p className="text-xs text-muted-foreground">
            Previsão: {formatCurrency(forecastBalance)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Receitas Planejadas</CardTitle>
          <DollarSign className="h-4 w-4 text-yellow-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-600">{formatCurrency(plannedRevenues)}</div>
          <p className="text-xs text-muted-foreground">
            Aguardando pagamento
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
