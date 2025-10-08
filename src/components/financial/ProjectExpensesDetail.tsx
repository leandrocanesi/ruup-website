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
import { EyeOff, Eye } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { formatDateForDB } from "@/lib/utils";

interface ProjectExpensesDetailProps {
  projectId: string;
  projectName: string;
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
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-1">Resumo Financeiro</h3>
        <p className="text-sm text-muted-foreground">Projeto: {projectName}</p>
      </div>

      <div className="border rounded-lg p-4 bg-card">
        <h4 className="text-md font-semibold mb-3 text-primary">
          DESPESAS COM PLATAFORMAS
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
              return (
                <TableRow
                  key={expense.id}
                  className={isHidden ? "opacity-40" : ""}
                >
                  <TableCell className={isHidden ? "line-through" : ""}>
                    {expense.description}
                  </TableCell>
                  <TableCell className={isHidden ? "line-through" : ""}>
                    {expense.payment_date
                      ? format(new Date(expense.payment_date), "dd/MM/yyyy", { locale: ptBR })
                      : "-"}
                  </TableCell>
                  <TableCell className={`text-right ${isHidden ? "line-through" : ""}`}>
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
                      title={isHidden ? "Mostrar despesa" : "Ocultar despesa"}
                    >
                      {isHidden ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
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
      </div>
    </div>
  );
}
