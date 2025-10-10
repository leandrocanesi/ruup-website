import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, ExternalLink, Plus, Trash2, Copy, Link2, FolderKanban } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ProjectAssociationDialog } from "./ProjectAssociationDialog";
import { format, startOfMonth, endOfMonth, startOfYear, endOfYear, addMonths, isSameDay } from "date-fns";
import { DateRange } from "react-day-picker";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { cn, formatDateForDB, parseDateFromDB } from "@/lib/utils";

const EXPENSE_CATEGORIES = [
  "Contabilidade",
  "Plataformas",
  "Encargos",
  "Pró-labore",
  "Marketing",
  "Terceirizados",
  "Planejado",
  "Lucro",
];

const RECURRENCE_OPTIONS = ["Mensal", "Parcelado", "Único", "Anual"];

interface ExpensesTableProps {
  selectedMonth: Date;
  filterType?: 'month' | 'year' | 'future';
  customDateRange?: DateRange;
}

export function ExpensesTable({ 
  selectedMonth,
  filterType = 'month',
  customDateRange 
}: ExpensesTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});
  const [projectAssociationOpen, setProjectAssociationOpen] = useState(false);
  const [associatingExpenseId, setAssociatingExpenseId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Determinar o range baseado no tipo de filtro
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

  const sortFinancialData = (data: any[]) => {
    return [...data].sort((a, b) => {
      // 1. Pagos primeiro, Planejados depois
      if (a.status === 'Pago' && b.status !== 'Pago') return -1;
      if (a.status !== 'Pago' && b.status === 'Pago') return 1;
      
      // 2. Dentro de cada grupo, ordenar por data
      if (a.status === 'Pago' && b.status === 'Pago') {
        // Pagos: ordenar por payment_date (mais antigo primeiro)
        const dateA = new Date(a.payment_date || a.due_date).getTime();
        const dateB = new Date(b.payment_date || b.due_date).getTime();
        return dateA - dateB;
      } else {
        // Planejados: ordenar por due_date (mais antigo primeiro)
        const dateA = new Date(a.due_date).getTime();
        const dateB = new Date(b.due_date).getTime();
        return dateA - dateB;
      }
    });
  };

  const { data: expenses, isLoading } = useQuery({
    queryKey: ["expenses-table", filterType, dateStart, dateEnd],
    queryFn: async () => {
      let query = supabase
        .from("expenses")
        .select(`
          *,
          project:projects(id, name, client_id)
        `);

      if (dateStart) {
        query = query.gte("due_date", dateStart);
      }
      if (dateEnd) {
        query = query.lte("due_date", dateEnd);
      }

      const { data, error } = await query;
      if (error) throw error;
      return sortFinancialData(data || []);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const { error } = await supabase
        .from("expenses")
        .update(updates)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses-table"] });
      toast.success("Despesa atualizada");
      setEditingId(null);
    },
    onError: (error: any) => {
      console.error("Erro ao atualizar despesa:", error);
      toast.error(`Erro ao atualizar despesa: ${error.message || "Erro desconhecido"}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("expenses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses-table"] });
      toast.success("Despesa excluída");
    },
    onError: () => {
      toast.error("Erro ao excluir despesa");
    },
  });

  const createMutation = useMutation({
    mutationFn: async (newExpense: any) => {
      const { error } = await supabase.from("expenses").insert(newExpense);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses-table"] });
      toast.success("Despesa criada");
      setEditingId(null);
    },
    onError: () => {
      toast.error("Erro ao criar despesa");
    },
  });

  const handleEdit = (expense: any) => {
    setEditingId(expense.id);
    setEditData(expense);
  };

  const handleSave = () => {
    // Validar campos obrigatórios
    if (!editData.due_date || !editData.description || !editData.amount) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    // Validar amount
    const amount = typeof editData.amount === 'string' ? parseFloat(editData.amount) : editData.amount;
    if (isNaN(amount) || amount <= 0) {
      toast.error("Valor deve ser um número válido maior que zero");
      return;
    }

    // Garantir consistência entre payment_date e status
    const consistentData = {
      ...editData,
      amount, // Usar o amount convertido
      status: editData.payment_date ? "Pago" : "Planejado"
    };
    
    // Remover campos aninhados que não existem na tabela expenses
    const { project, ...cleanData } = consistentData;
    
    console.log("Salvando despesa com dados:", cleanData);
    
    if (editingId === "new") {
      createMutation.mutate(cleanData);
    } else if (editingId) {
      updateMutation.mutate({ id: editingId, updates: cleanData });
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditData({});
  };

  const handleAddNew = () => {
    setEditingId("new");
    setEditData({
      due_date: formatDateForDB(new Date()),
      amount: 0,
      description: "",
      recurrence: "Mensal",
      category: "Contabilidade",
      status: "Planejado",
    });
  };

  const updateInstallmentInDescription = (description: string): string => {
    const installmentPattern = /(\d{1,2})\/(\d{1,2})/g;
    
    return description.replace(installmentPattern, (match, current, total) => {
      const currentNum = parseInt(current, 10);
      const totalNum = parseInt(total, 10);
      
      if (currentNum < totalNum) {
        const newCurrent = (currentNum + 1).toString().padStart(current.length, '0');
        return `${newCurrent}/${total}`;
      }
      
      return match;
    });
  };

  const handleReplicateMonthlyExpenses = async () => {
    if (filterType !== 'month') {
      toast.error("Esta função só está disponível na visão mensal");
      return;
    }

    const expensesToReplicate = expenses?.filter(
      exp => exp.recurrence === "Mensal" || exp.recurrence === "Parcelado"
    );

    if (!expensesToReplicate || expensesToReplicate.length === 0) {
      toast.info("Nenhuma despesa mensal ou parcelada encontrada para replicar");
      return;
    }

    const nextMonth = addMonths(selectedMonth, 1);
    const nextMonthStart = formatDateForDB(startOfMonth(nextMonth));
    const nextMonthEnd = formatDateForDB(endOfMonth(nextMonth));

    const { data: existingExpenses } = await supabase
      .from("expenses")
      .select("description, due_date")
      .gte("due_date", nextMonthStart)
      .lte("due_date", nextMonthEnd);

    const newExpenses = [];
    const duplicates = [];

    for (const expense of expensesToReplicate) {
      const currentDueDate = parseDateFromDB(expense.due_date)!;
      const newDueDate = addMonths(currentDueDate, 1);
      
      let newDescription = expense.description;
      if (expense.recurrence === "Parcelado") {
        newDescription = updateInstallmentInDescription(expense.description);
      }

      const isDuplicate = existingExpenses?.some(
        ex => ex.description === newDescription && 
        isSameDay(parseDateFromDB(ex.due_date)!, newDueDate)
      );

      if (isDuplicate) {
        duplicates.push(expense.description);
        continue;
      }

      newExpenses.push({
        due_date: formatDateForDB(newDueDate),
        amount: expense.amount,
        description: newDescription,
        recurrence: expense.recurrence,
        category: expense.category,
        status: "Planejado",
        payment_date: null,
        receipt_url: null,
        project_id: expense.project_id,
      });
    }

    if (newExpenses.length > 0) {
      const { error } = await supabase
        .from("expenses")
        .insert(newExpenses);

      if (error) {
        toast.error("Erro ao replicar despesas");
        return;
      }

      toast.success(
        `${newExpenses.length} despesa(s) replicada(s) para ${format(nextMonth, "MMMM/yyyy", { locale: ptBR })}`
      );
      
      queryClient.invalidateQueries({ queryKey: ["expenses-table"] });
    }

    if (duplicates.length > 0) {
      toast.warning(
        `${duplicates.length} despesa(s) já existem no próximo mês: ${duplicates.join(", ")}`
      );
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  if (isLoading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button onClick={handleAddNew} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          Nova Despesa
        </Button>
        
        <Button 
          onClick={handleReplicateMonthlyExpenses} 
          variant="outline"
          className="w-full sm:w-auto"
          disabled={filterType !== 'month'}
        >
          <Copy className="mr-2 h-4 w-4" />
          Replicar Despesas Mensais
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vencimento</TableHead>
              <TableHead>Pagamento</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Recorrência</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Projeto</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Comprovante</TableHead>
              <TableHead className="w-[180px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {editingId === "new" && (
              <TableRow>
                <TableCell>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {editData.due_date ? format(parseDateFromDB(editData.due_date)!, "dd/MM/yyyy", { locale: ptBR }) : "Selecione"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={parseDateFromDB(editData.due_date)}
                        onSelect={(date) =>
                          setEditData({ ...editData, due_date: formatDateForDB(date) })
                        }
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </TableCell>
                <TableCell>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {editData.payment_date ? format(parseDateFromDB(editData.payment_date)!, "dd/MM/yyyy", { locale: ptBR }) : "Opcional"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={parseDateFromDB(editData.payment_date)}
                        onSelect={(date) =>
                          setEditData({ 
                            ...editData, 
                            payment_date: formatDateForDB(date),
                            status: date ? "Pago" : "Planejado"
                          })
                        }
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    step="0.01"
                    value={editData.amount}
                    onChange={(e) => setEditData({ ...editData, amount: parseFloat(e.target.value) || 0 })}
                    className="w-32"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    value={editData.description}
                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  />
                </TableCell>
                <TableCell>
                  <Select
                    value={editData.recurrence}
                    onValueChange={(value) => setEditData({ ...editData, recurrence: value })}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RECURRENCE_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select
                    value={editData.category}
                    onValueChange={(value) => setEditData({ ...editData, category: value })}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EXPENSE_CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <span className="text-muted-foreground text-sm">-</span>
                </TableCell>
                <TableCell>
                  <Select
                    value={editData.status}
                    onValueChange={(value) => setEditData({ ...editData, status: value })}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Planejado">Planejado</SelectItem>
                      <SelectItem value="Pago">Pago</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Input
                    value={editData.receipt_url || ""}
                    onChange={(e) => setEditData({ ...editData, receipt_url: e.target.value })}
                    placeholder="URL"
                  />
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSave}>
                      Salvar
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleCancel}>
                      Cancelar
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {expenses?.map((expense) => (
              <TableRow key={expense.id}>
                {editingId === expense.id ? (
                  <>
                    <TableCell>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {format(parseDateFromDB(editData.due_date)!, "dd/MM/yyyy", { locale: ptBR })}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={parseDateFromDB(editData.due_date)}
                            onSelect={(date) =>
                              setEditData({ ...editData, due_date: formatDateForDB(date) })
                            }
                            className={cn("p-3 pointer-events-auto")}
                          />
                        </PopoverContent>
                      </Popover>
                    </TableCell>
                    <TableCell>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {editData.payment_date ? format(parseDateFromDB(editData.payment_date)!, "dd/MM/yyyy", { locale: ptBR }) : "Opcional"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={parseDateFromDB(editData.payment_date)}
                            onSelect={(date) =>
                              setEditData({ 
                                ...editData, 
                                payment_date: formatDateForDB(date),
                                status: date ? "Pago" : "Planejado"
                              })
                            }
                            className={cn("p-3 pointer-events-auto")}
                          />
                        </PopoverContent>
                      </Popover>
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        value={editData.amount}
                        onChange={(e) => setEditData({ ...editData, amount: parseFloat(e.target.value) || 0 })}
                        className="w-32"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        value={editData.description}
                        onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                      />
                    </TableCell>
                    <TableCell>
                      <Select
                        value={editData.recurrence}
                        onValueChange={(value) => setEditData({ ...editData, recurrence: value })}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {RECURRENCE_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={editData.category}
                        onValueChange={(value) => setEditData({ ...editData, category: value })}
                      >
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {EXPENSE_CATEGORIES.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <span className="text-muted-foreground text-sm">-</span>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={editData.status}
                        onValueChange={(value) => setEditData({ ...editData, status: value })}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Planejado">Planejado</SelectItem>
                          <SelectItem value="Pago">Pago</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Input
                        value={editData.receipt_url || ""}
                        onChange={(e) => setEditData({ ...editData, receipt_url: e.target.value })}
                        placeholder="URL"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={handleSave}>
                          Salvar
                        </Button>
                        <Button size="sm" variant="outline" onClick={handleCancel}>
                          Cancelar
                        </Button>
                      </div>
                    </TableCell>
                  </>
                ) : (
                  <>
                    <TableCell>{format(parseDateFromDB(expense.due_date)!, "dd/MM/yyyy", { locale: ptBR })}</TableCell>
                    <TableCell>
                      {expense.payment_date ? format(parseDateFromDB(expense.payment_date)!, "dd/MM/yyyy", { locale: ptBR }) : "-"}
                    </TableCell>
                    <TableCell className="font-medium">{formatCurrency(Number(expense.amount))}</TableCell>
                    <TableCell>{expense.description}</TableCell>
                    <TableCell>{expense.recurrence}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium bg-primary/10 text-primary">
                        {expense.category}
                      </span>
                    </TableCell>
                    <TableCell>
                      {expense.project ? (
                        <Badge variant="outline" className="gap-1">
                          <FolderKanban className="h-3 w-3" />
                          {expense.project.name}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium",
                          expense.status === "Pago"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        )}
                      >
                        {expense.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      {expense.receipt_url && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(expense.receipt_url, "_blank")}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setAssociatingExpenseId(expense.id);
                            setProjectAssociationOpen(true);
                          }}
                          title="Associar projeto"
                        >
                          <Link2 className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(expense)}>
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteMutation.mutate(expense.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </>
                )}
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={2} className="text-right font-semibold">
                Total Geral:
              </TableCell>
              <TableCell className="font-bold text-lg">
                {formatCurrency(
                  expenses?.reduce((sum, expense) => sum + Number(expense.amount), 0) || 0
                )}
              </TableCell>
              <TableCell colSpan={6}></TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>

      <ProjectAssociationDialog
        open={projectAssociationOpen}
        onOpenChange={setProjectAssociationOpen}
        expenseId={associatingExpenseId}
        currentProjectId={
          expenses?.find((exp) => exp.id === associatingExpenseId)?.project_id
        }
        onSuccess={() => {
          setAssociatingExpenseId(null);
        }}
      />
    </div>
  );
}
