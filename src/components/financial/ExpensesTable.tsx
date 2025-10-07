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
} from "@/components/ui/table";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, ExternalLink, Plus, Trash2 } from "lucide-react";
import { format, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";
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

  const { data: expenses, isLoading } = useQuery({
    queryKey: ["expenses-table", filterType, dateStart, dateEnd],
    queryFn: async () => {
      let query = supabase
        .from("expenses")
        .select("*")
        .order("due_date", { ascending: false });

      if (dateStart) {
        query = query.gte("due_date", dateStart);
      }
      if (dateEnd) {
        query = query.lte("due_date", dateEnd);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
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
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      toast.success("Despesa atualizada");
      setEditingId(null);
    },
    onError: () => {
      toast.error("Erro ao atualizar despesa");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("expenses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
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
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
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
    // Garantir consistência entre payment_date e status
    const consistentData = {
      ...editData,
      status: editData.payment_date ? "Pago" : "Planejado"
    };
    
    if (editingId === "new") {
      createMutation.mutate(consistentData);
    } else if (editingId) {
      updateMutation.mutate({ id: editingId, updates: consistentData });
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
      <Button onClick={handleAddNew} className="w-full sm:w-auto">
        <Plus className="mr-2 h-4 w-4" />
        Nova Despesa
      </Button>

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
              <TableHead>Status</TableHead>
              <TableHead>Comprovante</TableHead>
              <TableHead className="w-[100px]">Ações</TableHead>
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
                    onChange={(e) => setEditData({ ...editData, amount: e.target.value })}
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
                        onChange={(e) => setEditData({ ...editData, amount: e.target.value })}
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
        </Table>
      </div>
    </div>
  );
}
