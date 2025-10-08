import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DateRange } from "react-day-picker";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, ChevronRight } from "lucide-react";
import { ProjectExpensesDetail } from "./ProjectExpensesDetail";
import { formatDateForDB } from "@/lib/utils";

interface ProjectFinancialAnalysisProps {
  selectedMonth: Date;
  filterType: 'month' | 'year' | 'future';
  customDateRange?: DateRange;
}

interface ProjectData {
  id: string;
  name: string;
  client_name: string;
  totalRevenues: number;
  totalExpenses: number;
  platformExpenses: number;
}

export function ProjectFinancialAnalysis({
  selectedMonth,
  filterType,
  customDateRange,
}: ProjectFinancialAnalysisProps) {
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());

  const { data: projects, isLoading } = useQuery({
    queryKey: ["projects-financial", selectedMonth, filterType, customDateRange],
    queryFn: async () => {
      // Buscar projetos com clientes
      const { data: projectsData, error: projectsError } = await supabase
        .from("projects")
        .select("id, name, client_id, clients(name)")
        .eq("status", "active");

      if (projectsError) throw projectsError;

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

      // Buscar receitas e despesas para cada projeto
      const projectsWithFinancials = await Promise.all(
        projectsData.map(async (project) => {
          // Buscar receitas PAGAS
          let paidRevenuesQuery = supabase
            .from("revenues")
            .select("amount")
            .eq("project_id", project.id)
            .eq("status", "Pago");

          if (startDate && endDate) {
            paidRevenuesQuery = paidRevenuesQuery
              .gte("payment_date", startDate)
              .lte("payment_date", endDate);
          }

          const { data: paidRevenues } = await paidRevenuesQuery;

          // Buscar receitas PLANEJADAS
          let plannedRevenuesQuery = supabase
            .from("revenues")
            .select("amount")
            .eq("project_id", project.id)
            .eq("status", "Planejado");

          if (startDate && endDate) {
            plannedRevenuesQuery = plannedRevenuesQuery
              .gte("due_date", startDate)
              .lte("due_date", endDate);
          }

          const { data: plannedRevenues } = await plannedRevenuesQuery;

          // Combinar receitas
          const revenues = [...(paidRevenues || []), ...(plannedRevenues || [])];

          // Buscar despesas PAGAS
          let paidExpensesQuery = supabase
            .from("expenses")
            .select("amount, category")
            .eq("project_id", project.id)
            .eq("status", "Pago");

          if (startDate && endDate) {
            paidExpensesQuery = paidExpensesQuery
              .gte("payment_date", startDate)
              .lte("payment_date", endDate);
          }

          const { data: paidExpenses } = await paidExpensesQuery;

          // Buscar despesas PLANEJADAS
          let plannedExpensesQuery = supabase
            .from("expenses")
            .select("amount, category")
            .eq("project_id", project.id)
            .eq("status", "Planejado");

          if (startDate && endDate) {
            plannedExpensesQuery = plannedExpensesQuery
              .gte("due_date", startDate)
              .lte("due_date", endDate);
          }

          const { data: plannedExpenses } = await plannedExpensesQuery;

          // Combinar despesas
          const expenses = [...(paidExpenses || []), ...(plannedExpenses || [])];

          const totalRevenues = revenues?.reduce((sum, r) => sum + Number(r.amount), 0) || 0;
          const totalExpenses = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
          const platformExpenses = expenses
            ?.filter(e => e.category === "Plataformas")
            .reduce((sum, e) => sum + Number(e.amount), 0) || 0;

          return {
            id: project.id,
            name: project.name,
            client_name: (project.clients as any)?.name || "Cliente não encontrado",
            totalRevenues,
            totalExpenses,
            platformExpenses,
          };
        })
      );

      return projectsWithFinancials;
    },
  });

  const toggleProject = (projectId: string) => {
    setExpandedProjects((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(projectId)) {
        newSet.delete(projectId);
      } else {
        newSet.add(projectId);
      }
      return newSet;
    });
  };

  if (isLoading) {
    return <div className="text-muted-foreground">Carregando projetos...</div>;
  }

  if (!projects || projects.length === 0) {
    return <div className="text-muted-foreground">Nenhum projeto ativo encontrado.</div>;
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12"></TableHead>
            <TableHead>Projeto</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead className="text-right">Receitas</TableHead>
            <TableHead className="text-right">Despesas Totais</TableHead>
            <TableHead className="text-right">Despesas Plataformas</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.map((project) => (
            <Collapsible
              key={project.id}
              open={expandedProjects.has(project.id)}
              onOpenChange={() => toggleProject(project.id)}
              asChild
            >
              <>
                <CollapsibleTrigger asChild>
                  <TableRow className="cursor-pointer hover:bg-muted/50">
                    <TableCell>
                      {expandedProjects.has(project.id) ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{project.name}</TableCell>
                    <TableCell>{project.client_name}</TableCell>
                    <TableCell className="text-right">
                      R$ {project.totalRevenues.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      R$ {project.totalExpenses.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      R$ {project.platformExpenses.toFixed(2)}
                    </TableCell>
                  </TableRow>
                </CollapsibleTrigger>
                <CollapsibleContent asChild>
                  <TableRow>
                    <TableCell colSpan={6} className="p-6 bg-muted/20">
                <ProjectExpensesDetail
                  projectId={project.id}
                  projectName={project.name}
                  clientName={project.client_name}
                  selectedMonth={selectedMonth}
                  filterType={filterType}
                  customDateRange={customDateRange}
                />
                    </TableCell>
                  </TableRow>
                </CollapsibleContent>
              </>
            </Collapsible>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
