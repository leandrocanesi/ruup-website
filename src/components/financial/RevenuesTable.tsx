import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { CalendarIcon, Plus, Trash2, UserPlus, Copy, FolderPlus, ExternalLink } from "lucide-react";
import { format, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";
import { DateRange } from "react-day-picker";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { cn, formatDateForDB, parseDateFromDB } from "@/lib/utils";
import { ClientDialog } from "./ClientDialog";
import { ProjectDialog } from "./ProjectDialog";
import { ProjectSplitDialog } from "./ProjectSplitDialog";

interface RevenuesTableProps {
  selectedMonth: Date;
  filterType?: 'month' | 'year' | 'future';
  customDateRange?: DateRange;
}

export function RevenuesTable({ 
  selectedMonth, 
  filterType = 'month',
  customDateRange 
}: RevenuesTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});
  const [clientDialogOpen, setClientDialogOpen] = useState(false);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [projectSplitDialogOpen, setProjectSplitDialogOpen] = useState(false);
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

  const { data: revenues, isLoading } = useQuery({
    queryKey: ["revenues-table", filterType, dateStart, dateEnd],
    queryFn: async () => {
      let query = supabase
        .from("revenues")
        .select(`
          *,
          client:clients(id, name),
          project_relation:projects(id, name, client_id)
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

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*, client:clients(name)")
        .order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .order("name");
      if (error) throw error;
      return data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const { error } = await supabase
        .from("revenues")
        .update(updates)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["revenues-table"] });
      toast.success("Receita atualizada");
      setEditingId(null);
    },
    onError: () => {
      toast.error("Erro ao atualizar receita");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("revenues").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["revenues-table"] });
      toast.success("Receita excluída");
    },
    onError: () => {
      toast.error("Erro ao excluir receita");
    },
  });

  const createMutation = useMutation({
    mutationFn: async (newRevenue: any) => {
      const { error } = await supabase.from("revenues").insert(newRevenue);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["revenues-table"] });
      toast.success("Receita criada");
      setEditingId(null);
    },
    onError: () => {
      toast.error("Erro ao criar receita");
    },
  });

  const handleEdit = (revenue: any) => {
    setEditingId(revenue.id);
    // Selecionar APENAS as colunas da tabela (sem objetos de JOIN)
    setEditData({
      id: revenue.id,
      due_date: revenue.due_date,
      payment_date: revenue.payment_date,
      invoice_date: revenue.invoice_date,
      amount: revenue.amount,
      client_id: revenue.client?.id || revenue.client_id,
      project: revenue.project, // Campo legado (string)
      project_id: revenue.project_relation?.id || revenue.project_id,
      installment: revenue.installment,
      status: revenue.status,
      group_id: revenue.group_id,
      invoice_url: revenue.invoice_url,
    });
  };

  const handleSave = () => {
    // Garantir que APENAS colunas válidas sejam enviadas
    const {
      due_date,
      payment_date,
      invoice_date,
      amount,
      client_id,
      project,
      project_id,
      installment,
      group_id,
      invoice_url,
    } = editData;

    const consistentData = {
      due_date,
      payment_date,
      invoice_date,
      amount,
      client_id,
      project: project || "", // Garantir que não seja null (campo obrigatório)
      project_id,
      installment,
      group_id,
      invoice_url,
      status: payment_date ? "Pago" : "Planejado",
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
      client_id: clients?.[0]?.id || "",
      project: "", // Campo legado obrigatório
      project_id: "",
      installment: "",
      status: "Planejado",
      invoice_url: "",
    });
  };

  const handleProjectSplitSave = async (splits: any[]) => {
    const groupId = crypto.randomUUID();
    
    const records = splits.map(split => ({
      due_date: editData.due_date,
      amount: split.amount,
      client_id: editData.client_id,
      project_id: split.project_id,
      project: "", // Campo legado, manter vazio
      status: editData.status || "Planejado",
      payment_date: editData.payment_date,
      invoice_date: editData.invoice_date,
      installment: editData.installment,
      group_id: groupId,
    }));
    
    const { error } = await supabase
      .from("revenues")
      .insert(records);
      
    if (!error) {
      toast.success(`Receita dividida entre ${splits.length} projetos`);
      queryClient.invalidateQueries({ queryKey: ["revenues-table"] });
      setEditingId(null);
      setEditData({});
    } else {
      toast.error("Erro ao dividir receita");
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
          Nova Receita
        </Button>
        <Button
          variant="outline"
          onClick={() => setClientDialogOpen(true)}
          className="w-full sm:w-auto"
        >
          <UserPlus className="mr-2 h-4 w-4" />
          Novo Cliente
        </Button>
      </div>

      <ClientDialog open={clientDialogOpen} onOpenChange={setClientDialogOpen} />
      <ProjectDialog 
        open={projectDialogOpen} 
        onOpenChange={setProjectDialogOpen}
        onSuccess={(projectId) => {
          setEditData({ ...editData, project_id: projectId });
          setProjectDialogOpen(false);
        }}
      />
      <ProjectSplitDialog
        open={projectSplitDialogOpen}
        onOpenChange={setProjectSplitDialogOpen}
        totalAmount={editData.amount || 0}
        clientId={editData.client_id}
        onSave={handleProjectSplitSave}
      />

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vencimento</TableHead>
              <TableHead>Pagamento</TableHead>
              <TableHead>Data NF</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Projeto</TableHead>
              <TableHead>Parcela</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Link NF</TableHead>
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
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {editData.invoice_date ? format(parseDateFromDB(editData.invoice_date)!, "dd/MM/yyyy", { locale: ptBR }) : "Opcional"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={parseDateFromDB(editData.invoice_date)}
                        onSelect={(date) =>
                          setEditData({ ...editData, invoice_date: formatDateForDB(date) })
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
                  <Select
                    value={editData.client_id}
                    onValueChange={(value) => setEditData({ ...editData, client_id: value })}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients?.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select
                    value={editData.project_id}
                    onValueChange={(value) => {
                      if (value === "NEW_PROJECT") {
                        setProjectDialogOpen(true);
                      } else if (value === "SPLIT_PROJECTS") {
                        if (!editData.amount || editData.amount <= 0) {
                          toast.error("Informe o valor antes de dividir");
                          return;
                        }
                        setProjectSplitDialogOpen(true);
                      } else {
                        setEditData({ ...editData, project_id: value, project: "" });
                      }
                    }}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NEW_PROJECT">
                        <div className="flex items-center">
                          <FolderPlus className="mr-2 h-4 w-4" />
                          Novo Projeto
                        </div>
                      </SelectItem>
                      <SelectItem value="SPLIT_PROJECTS">
                        <div className="flex items-center">
                          <Copy className="mr-2 h-4 w-4" />
                          Dividir entre Projetos
                        </div>
                      </SelectItem>
                      {projects
                        ?.filter(p => p.client_id === editData.client_id)
                        .map(project => (
                          <SelectItem key={project.id} value={project.id}>
                            {project.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Input
                    value={editData.installment || ""}
                    onChange={(e) => setEditData({ ...editData, installment: e.target.value })}
                    className="w-24"
                  />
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
                    value={editData.invoice_url || ""}
                    onChange={(e) => setEditData({ ...editData, invoice_url: e.target.value })}
                    placeholder="URL da NF"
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
            {revenues?.map((revenue: any) => (
              <TableRow key={revenue.id}>
                {editingId === revenue.id ? (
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
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {editData.invoice_date ? format(parseDateFromDB(editData.invoice_date)!, "dd/MM/yyyy", { locale: ptBR }) : "Opcional"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={parseDateFromDB(editData.invoice_date)}
                            onSelect={(date) =>
                              setEditData({ ...editData, invoice_date: formatDateForDB(date) })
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
                      <Select
                        value={editData.client_id}
                        onValueChange={(value) => setEditData({ ...editData, client_id: value })}
                      >
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {clients?.map((client) => (
                            <SelectItem key={client.id} value={client.id}>
                              {client.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={editData.project_id}
                        onValueChange={(value) => {
                          if (value === "NEW_PROJECT") {
                            setProjectDialogOpen(true);
                          } else {
                            setEditData({ ...editData, project_id: value, project: "" });
                          }
                        }}
                      >
                        <SelectTrigger className="w-48">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="NEW_PROJECT">
                            <div className="flex items-center">
                              <FolderPlus className="mr-2 h-4 w-4" />
                              Novo Projeto
                            </div>
                          </SelectItem>
                          {projects
                            ?.filter(p => p.client_id === editData.client_id)
                            .map(project => (
                              <SelectItem key={project.id} value={project.id}>
                                {project.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Input
                        value={editData.installment || ""}
                        onChange={(e) => setEditData({ ...editData, installment: e.target.value })}
                        className="w-24"
                      />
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
                        value={editData.invoice_url || ""}
                        onChange={(e) => setEditData({ ...editData, invoice_url: e.target.value })}
                        placeholder="URL da NF"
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
                    <TableCell>{format(parseDateFromDB(revenue.due_date)!, "dd/MM/yyyy", { locale: ptBR })}</TableCell>
                    <TableCell>
                      {revenue.payment_date ? format(parseDateFromDB(revenue.payment_date)!, "dd/MM/yyyy", { locale: ptBR }) : "-"}
                    </TableCell>
                    <TableCell>
                      {revenue.invoice_date ? format(parseDateFromDB(revenue.invoice_date)!, "dd/MM/yyyy", { locale: ptBR }) : "-"}
                    </TableCell>
                    <TableCell className="font-medium">{formatCurrency(Number(revenue.amount))}</TableCell>
                    <TableCell>{revenue.client?.name || "-"}</TableCell>
                    <TableCell>
                      {revenue.group_id && <Badge variant="outline" className="mr-2">Dividido</Badge>}
                      {revenue.project_relation?.name || revenue.project || "-"}
                    </TableCell>
                    <TableCell>{revenue.installment || "-"}</TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium",
                          revenue.status === "Pago"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        )}
                      >
                        {revenue.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      {revenue.invoice_url && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(revenue.invoice_url, "_blank")}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleEdit(revenue)}>
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteMutation.mutate(revenue.id)}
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
              <TableCell colSpan={3} className="text-right font-semibold">
                Total Geral:
              </TableCell>
              <TableCell className="font-bold text-lg">
                {formatCurrency(
                  revenues?.reduce((sum, revenue) => sum + Number(revenue.amount), 0) || 0
                )}
              </TableCell>
              <TableCell colSpan={6}></TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  );
}
