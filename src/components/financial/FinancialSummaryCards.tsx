import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DateRange } from "react-day-picker";
import { formatDateForDB } from "@/lib/utils";

interface FinancialSummaryCardsProps {
  dateRange: DateRange | undefined;
}

export function FinancialSummaryCards({ dateRange }: FinancialSummaryCardsProps) {
  const { data: expenses } = useQuery({
    queryKey: ["expenses-summary", dateRange],
    queryFn: async () => {
      let query = supabase.from("expenses").select("*");
      
      if (dateRange?.from) {
        query = query.gte('due_date', formatDateForDB(dateRange.from));
      }
      if (dateRange?.to) {
        query = query.lte('due_date', formatDateForDB(dateRange.to));
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const { data: revenues } = useQuery({
    queryKey: ["revenues-summary", dateRange],
    queryFn: async () => {
      let query = supabase.from("revenues").select("*");
      
      if (dateRange?.from) {
        query = query.gte('due_date', formatDateForDB(dateRange.from));
      }
      if (dateRange?.to) {
        query = query.lte('due_date', formatDateForDB(dateRange.to));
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
            Receitas Pagas - Despesas Pagas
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
