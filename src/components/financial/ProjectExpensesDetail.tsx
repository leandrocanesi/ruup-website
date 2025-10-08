import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DateRange } from "react-day-picker";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EyeOff, Eye, TrendingUp, TrendingDown, Wallet, Percent } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { formatDateForDB } from "@/lib/utils";

interface ProjectExpensesDetailProps {
  projectId: string;
  projectName: string;
  clientName: string;
  selectedMonth: Date;
  filterType: 'month' | 'year' | 'future';
  customDateRange?: DateRange;
}

interface PlatformExpense {
  id: string;
  description: string;
  payment_date: string;
  amount: number;
}

export function ProjectExpensesDetail({
  projectId,
  projectName,
  clientName,
  selectedMonth,
  filterType,
  customDateRange,
}: ProjectExpensesDetailProps) {
  const [hiddenExpenseIds, setHiddenExpenseIds] = useState<Set<string>>(new Set());

  const { data: expenses, isLoading } = useQuery({
    queryKey: ["platform-expenses", projectId, selectedMonth, filterType, customDateRange],
    queryFn: async () => {
      // Definir range de datas baseado no filtro
      let startDate: string | undefined;
      let endDate: string | undefined;

      if (filterType === 'month') {
        if (customDateRange?.from && customDateRange?.to) {
          startDate = formatDateForDB(customDateRange.from);
          endDate = formatDateForDB(customDateRange.to);
        } else {
          const start = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1);
          const end = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0);
          startDate = formatDateForDB(start);
          endDate = formatDateForDB(end);
        }
      } else if (filterType === 'year') {
        const start = new Date(selectedMonth.getFullYear(), 0, 1);
        const end = new Date(selectedMonth.getFullYear(), 11, 31);
        startDate = formatDateForDB(start);
        endDate = formatDateForDB(end);
      }

      let query = supabase
        .from("expenses")
        .select("id, description, payment_date, amount")
        .eq("project_id", projectId)
        .eq("category", "Plataformas")
        .eq("status", "Pago")
        .order("payment_date", { ascending: true });

      if (startDate && endDate) {
        query = query.gte("payment_date", startDate).lte("payment_date", endDate);
      }

      const { data, error } = await query;

      if (error) throw error;

      return (data || []) as PlatformExpense[];
    },
  });

  // Query para dados financeiros completos do projeto
  const { data: projectFinancials } = useQuery({
    queryKey: ["project-complete-financials", projectId, selectedMonth, filterType, customDateRange],
    queryFn: async () => {
      // Usar o mesmo range de datas
      let startDate: string | undefined;
      let endDate: string | undefined;

      if (filterType === 'month') {
        if (customDateRange?.from && customDateRange?.to) {
          startDate = formatDateForDB(customDateRange.from);
          endDate = formatDateForDB(customDateRange.to);
        } else {
          const start = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1);
          const end = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0);
          startDate = formatDateForDB(start);
          endDate = formatDateForDB(end);
        }
      } else if (filterType === 'year') {
        const start = new Date(selectedMonth.getFullYear(), 0, 1);
        const end = new Date(selectedMonth.getFullYear(), 11, 31);
        startDate = formatDateForDB(start);
        endDate = formatDateForDB(end);
      }

      // Buscar receitas PAGAS
      let paidRevenuesQuery = supabase
        .from("revenues")
        .select("amount, status")
        .eq("project_id", projectId)
        .eq("status", "Pago");

      if (startDate && endDate) {
        paidRevenuesQuery = paidRevenuesQuery
          .gte("payment_date", startDate)
          .lte("payment_date", endDate);
      }

      const { data: paidRevenuesData } = await paidRevenuesQuery;

      // Buscar receitas PLANEJADAS
      let plannedRevenuesQuery = supabase
        .from("revenues")
        .select("amount, status")
        .eq("project_id", projectId)
        .eq("status", "Planejado");

      if (startDate && endDate) {
        plannedRevenuesQuery = plannedRevenuesQuery
          .gte("due_date", startDate)
          .lte("due_date", endDate);
      }

      const { data: plannedRevenuesData } = await plannedRevenuesQuery;

      // Combinar receitas
      const revenues = [...(paidRevenuesData || []), ...(plannedRevenuesData || [])];

      // Buscar despesas PAGAS
      let paidExpensesQuery = supabase
        .from("expenses")
        .select("amount, status, category")
        .eq("project_id", projectId)
        .eq("status", "Pago");

      if (startDate && endDate) {
        paidExpensesQuery = paidExpensesQuery
          .gte("payment_date", startDate)
          .lte("payment_date", endDate);
      }

      const { data: paidExpensesData } = await paidExpensesQuery;

      // Buscar despesas PLANEJADAS
      let plannedExpensesQuery = supabase
        .from("expenses")
        .select("amount, status, category")
        .eq("project_id", projectId)
        .eq("status", "Planejado");

      if (startDate && endDate) {
        plannedExpensesQuery = plannedExpensesQuery
          .gte("due_date", startDate)
          .lte("due_date", endDate);
      }

      const { data: plannedExpensesData } = await plannedExpensesQuery;

      // Combinar despesas
      const allExpenses = [...(paidExpensesData || []), ...(plannedExpensesData || [])];

      // Calcular totais
      const paidRevenues = revenues?.filter(r => r.status === "Pago")
        .reduce((sum, r) => sum + Number(r.amount), 0) || 0;
      const plannedRevenues = revenues?.filter(r => r.status === "Planejado")
        .reduce((sum, r) => sum + Number(r.amount), 0) || 0;
      
      const paidExpenses = allExpenses?.filter(e => e.status === "Pago")
        .reduce((sum, e) => sum + Number(e.amount), 0) || 0;
      const plannedExpenses = allExpenses?.filter(e => e.status === "Planejado")
        .reduce((sum, e) => sum + Number(e.amount), 0) || 0;
      
      const platformExpenses = allExpenses?.filter(e => e.category === "Plataformas" && e.status === "Pago")
        .reduce((sum, e) => sum + Number(e.amount), 0) || 0;
      
      const paidExpensesExceptPlatforms = paidExpenses - platformExpenses;

      const totalRevenues = paidRevenues + plannedRevenues;
      const totalExpenses = paidExpenses + plannedExpenses;
      
      const realProfit = paidRevenues - paidExpenses;
      const projectedProfit = totalRevenues - totalExpenses;
      
      const realMargin = paidRevenues > 0 ? (realProfit / paidRevenues) * 100 : 0;
      const projectedMargin = totalRevenues > 0 ? (projectedProfit / totalRevenues) * 100 : 0;

      return {
        paidRevenues,
        plannedRevenues,
        totalRevenues,
        paidExpenses,
        paidExpensesExceptPlatforms,
        plannedExpenses,
        totalExpenses,
        platformExpenses,
        realProfit,
        projectedProfit,
        realMargin,
        projectedMargin,
      };
    },
  });

  const toggleHideExpense = (expenseId: string) => {
    setHiddenExpenseIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(expenseId)) {
        newSet.delete(expenseId);
      } else {
        newSet.add(expenseId);
      }
      return newSet;
    });
  };

  // Calcular totais apenas com despesas visíveis
  const visibleExpenses = expenses?.filter(e => !hiddenExpenseIds.has(e.id)) || [];
  const subtotal = visibleExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const maintenanceFee = subtotal * 0.10;
  const total = subtotal + maintenanceFee;

  // Função para determinar cor da margem
  const getMarginColor = (margin: number) => {
    if (margin >= 20) return "text-green-600";
    if (margin >= 10) return "text-yellow-600";
    return "text-red-600";
  };

  if (isLoading) {
    return <div className="text-muted-foreground">Carregando despesas...</div>;
  }

  if (!expenses || expenses.length === 0) {
    return (
      <div className="text-muted-foreground">
        Nenhuma despesa com plataformas encontrada para este projeto no período selecionado.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* SEÇÃO 1: RESUMO FINANCEIRO COMPLETO */}
      <div className="border rounded-lg p-6 bg-card">
        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
          📊 RESUMO FINANCEIRO DO PROJETO
        </h3>
        <p className="text-sm text-muted-foreground mb-6">
          Projeto: <span className="font-medium">{projectName}</span> | Cliente: <span className="font-medium">{clientName}</span>
        </p>

        {/* Cards de Métricas Principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Card: Receitas Totais */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                Receitas Totais
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                R$ {(projectFinancials?.totalRevenues || 0).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Pagas: R$ {(projectFinancials?.paidRevenues || 0).toFixed(2)}
              </p>
            </CardContent>
          </Card>

          {/* Card: Despesas Totais */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-red-600" />
                Despesas Totais
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                R$ {(projectFinancials?.totalExpenses || 0).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Pagas: R$ {(projectFinancials?.paidExpenses || 0).toFixed(2)}
              </p>
            </CardContent>
          </Card>

          {/* Card: Lucro Real */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Wallet className="h-4 w-4 text-primary" />
                Lucro Real
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${(projectFinancials?.realProfit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                R$ {(projectFinancials?.realProfit || 0).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Apenas valores pagos
              </p>
            </CardContent>
          </Card>

          {/* Card: Margem de Lucro */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Percent className="h-4 w-4 text-primary" />
                Margem de Lucro
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getMarginColor(projectFinancials?.realMargin || 0)}`}>
                {(projectFinancials?.realMargin || 0).toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Projetada: {(projectFinancials?.projectedMargin || 0).toFixed(1)}%
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Lista Detalhada */}
        <div className="bg-muted/30 rounded-lg p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">• Receitas Pagas:</span>
            <span className="font-medium">R$ {(projectFinancials?.paidRevenues || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">• Receitas Planejadas:</span>
            <span className="font-medium">R$ {(projectFinancials?.plannedRevenues || 0).toFixed(2)}</span>
          </div>
          <Separator className="my-2" />
          <div className="flex justify-between">
            <span className="text-muted-foreground">• Despesas Pagas (exceto plataformas):</span>
            <span className="font-medium">R$ {(projectFinancials?.paidExpensesExceptPlatforms || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">• Despesas Planejadas:</span>
            <span className="font-medium">R$ {(projectFinancials?.plannedExpenses || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">• Despesas com Plataformas:</span>
            <span className="font-medium">R$ {(projectFinancials?.platformExpenses || 0).toFixed(2)}</span>
          </div>
          <Separator className="my-2" />
          <div className="flex justify-between">
            <span className="text-muted-foreground">• Margem de Lucro Real:</span>
            <span className={`font-bold ${getMarginColor(projectFinancials?.realMargin || 0)}`}>
              {(projectFinancials?.realMargin || 0).toFixed(1)}%
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">• Margem de Lucro Projetada:</span>
            <span className={`font-medium ${getMarginColor(projectFinancials?.projectedMargin || 0)}`}>
              {(projectFinancials?.projectedMargin || 0).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* SEPARADOR VISUAL */}
      <Separator className="my-4" />

      {/* SEÇÃO 2: DESPESAS COM PLATAFORMAS (área para print) */}
      <div className="border rounded-lg p-4 bg-card">
        <h4 className="text-md font-semibold mb-3 text-primary flex items-center gap-2">
          🔧 DESPESAS COM PLATAFORMAS
        </h4>
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Descrição</TableHead>
              <TableHead>Data Pagamento</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.map((expense) => {
              const isHidden = hiddenExpenseIds.has(expense.id);
              
              // Não renderizar despesas ocultas
              if (isHidden) {
                return null;
              }
              
              return (
                <TableRow key={expense.id}>
                  <TableCell>{expense.description}</TableCell>
                  <TableCell>
                    {expense.payment_date
                      ? format(new Date(expense.payment_date), "dd/MM/yyyy", { locale: ptBR })
                      : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    R$ {Number(expense.amount).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                      Pago
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleHideExpense(expense.id)}
                      title="Ocultar despesa"
                    >
                      <EyeOff className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={2} className="font-medium">
                Subtotal Plataformas
              </TableCell>
              <TableCell className="text-right font-medium">
                R$ {subtotal.toFixed(2)}
              </TableCell>
              <TableCell colSpan={2}></TableCell>
            </TableRow>
            <TableRow>
              <TableCell colSpan={2} className="font-medium">
                Taxa de Manutenção (10%)
              </TableCell>
              <TableCell className="text-right font-medium">
                R$ {maintenanceFee.toFixed(2)}
              </TableCell>
              <TableCell colSpan={2}></TableCell>
            </TableRow>
            <TableRow className="bg-primary/10">
              <TableCell colSpan={2} className="font-bold text-lg">
                TOTAL A REPASSAR
              </TableCell>
              <TableCell className="text-right font-bold text-lg">
                R$ {total.toFixed(2)}
              </TableCell>
              <TableCell colSpan={2}></TableCell>
            </TableRow>
          </TableFooter>
        </Table>

        {/* Botão para mostrar despesas ocultas */}
        {hiddenExpenseIds.size > 0 && (
          <div className="mt-3 text-sm text-muted-foreground flex items-center gap-2">
            <span>{hiddenExpenseIds.size} despesa(s) oculta(s).</span>
            <Button
              variant="link"
              size="sm"
              onClick={() => setHiddenExpenseIds(new Set())}
              className="h-auto p-0"
            >
              Mostrar todas
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
