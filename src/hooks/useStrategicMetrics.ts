import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getQuarterDateRange, getAllQuarters } from "@/lib/kpi-calculations";
import { format } from "date-fns";

export interface QuarterlyData {
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  revenue: number;
  expenses: number;
  profit: number;
  margin: number;
}

export interface ClientData {
  id: string;
  name: string;
  totalRevenue: number;
  projectCount: number;
  firstRevenueDate: Date;
  lastActivityDate: Date;
}

export const useStrategicMetrics = (year: number = new Date().getFullYear()) => {
  // Query de receitas e despesas por trimestre
  const { data: quarterlyData, isLoading: isLoadingQuarterly } = useQuery({
    queryKey: ["strategic-quarterly", year],
    queryFn: async () => {
      const quarters = getAllQuarters();
      const results: QuarterlyData[] = [];

      for (const quarter of quarters) {
        const { start, end } = getQuarterDateRange(quarter, year);
        const startStr = format(start, 'yyyy-MM-dd');
        const endStr = format(end, 'yyyy-MM-dd');

        // Receitas realizadas
        const { data: revenues } = await supabase
          .from("revenues")
          .select("amount")
          .gte("payment_date", startStr)
          .lte("payment_date", endStr)
          .eq("status", "Pago");

        // Despesas pagas
        const { data: expenses } = await supabase
          .from("expenses")
          .select("amount")
          .gte("payment_date", startStr)
          .lte("payment_date", endStr)
          .eq("status", "Pago");

        const totalRevenue = revenues?.reduce((sum, r) => sum + Number(r.amount), 0) || 0;
        const totalExpenses = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
        const profit = totalRevenue - totalExpenses;
        const margin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;

        results.push({
          quarter,
          revenue: totalRevenue,
          expenses: totalExpenses,
          profit,
          margin,
        });
      }

      return results;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Query de novos clientes por trimestre
  const { data: newClientsByQuarter, isLoading: isLoadingNewClients } = useQuery({
    queryKey: ["new-clients-quarterly", year],
    queryFn: async () => {
      const quarters = getAllQuarters();
      const results: Record<string, number> = {};

      for (const quarter of quarters) {
        const { start, end } = getQuarterDateRange(quarter, year);
        const startStr = format(start, 'yyyy-MM-dd');
        const endStr = format(end, 'yyyy-MM-dd');

        // Buscar primeira receita de cada cliente
        const { data: revenues } = await supabase
          .from("revenues")
          .select("client_id, due_date")
          .gte("due_date", startStr)
          .lte("due_date", endStr)
          .order("due_date", { ascending: true });

        // Agrupar por cliente e pegar a primeira data
        const clientFirstRevenue = new Map<string, string>();
        revenues?.forEach((r) => {
          if (!clientFirstRevenue.has(r.client_id)) {
            clientFirstRevenue.set(r.client_id, r.due_date);
          }
        });

        results[quarter] = clientFirstRevenue.size;
      }

      return results;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Query de clientes inativos (sem projetos ativos há 6+ meses)
  const { data: inactiveClients, isLoading: isLoadingInactive } = useQuery({
    queryKey: ["inactive-clients", year],
    queryFn: async () => {
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      const sixMonthsAgoStr = format(sixMonthsAgo, 'yyyy-MM-dd');

      const { data: clients } = await supabase
        .from("clients")
        .select(`
          id,
          name,
          projects!inner(id, status, end_date)
        `);

      const inactive = clients?.filter((client) => {
        const hasActiveProjects = client.projects.some(
          (p: any) => p.status === 'active'
        );
        
        if (hasActiveProjects) return false;

        // Verificar se todos os projetos terminaram há mais de 6 meses
        const allProjectsOld = client.projects.every(
          (p: any) => !p.end_date || p.end_date < sixMonthsAgoStr
        );

        return allProjectsOld || client.projects.length === 0;
      }) || [];

      return inactive;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Query de despesas de marketing por trimestre
  const { data: marketingExpensesByQuarter, isLoading: isLoadingMarketing } = useQuery({
    queryKey: ["marketing-expenses-quarterly", year],
    queryFn: async () => {
      const quarters = getAllQuarters();
      const results: Record<string, number> = {};

      for (const quarter of quarters) {
        const { start, end } = getQuarterDateRange(quarter, year);
        const startStr = format(start, 'yyyy-MM-dd');
        const endStr = format(end, 'yyyy-MM-dd');

        const { data: expenses } = await supabase
          .from("expenses")
          .select("amount")
          .eq("category", "Marketing")
          .gte("payment_date", startStr)
          .lte("payment_date", endStr)
          .eq("status", "Pago");

        results[quarter] = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
      }

      return results;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Query de clientes ativos e análise detalhada
  const { data: clientsAnalysis, isLoading: isLoadingClients } = useQuery({
    queryKey: ["clients-analysis", year],
    queryFn: async () => {
      const { data: clients } = await supabase
        .from("clients")
        .select(`
          id,
          name,
          projects(id, status, start_date, end_date),
          revenues(amount, due_date, payment_date)
        `);

      const analysis: ClientData[] = clients?.map((client) => {
        const totalRevenue = client.revenues?.reduce(
          (sum: number, r: any) => sum + Number(r.amount || 0),
          0
        ) || 0;

        const projectCount = client.projects?.length || 0;
        
        const firstRevenue = client.revenues?.sort(
          (a: any, b: any) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
        )[0];

        const lastActivity = client.projects?.reduce((latest: Date | null, p: any) => {
          const endDate = p.end_date ? new Date(p.end_date) : new Date();
          if (!latest || endDate > latest) return endDate;
          return latest;
        }, null) || new Date();

        return {
          id: client.id,
          name: client.name,
          totalRevenue,
          projectCount,
          firstRevenueDate: firstRevenue ? new Date(firstRevenue.due_date) : new Date(),
          lastActivityDate: lastActivity,
        };
      }) || [];

      return analysis.sort((a, b) => b.totalRevenue - a.totalRevenue);
    },
    staleTime: 5 * 60 * 1000,
  });

  // Query de total de projetos
  const { data: projectsStats, isLoading: isLoadingProjects } = useQuery({
    queryKey: ["projects-stats", year],
    queryFn: async () => {
      const { data: projects } = await supabase
        .from("projects")
        .select("id, status, start_date, end_date");

      const active = projects?.filter((p) => p.status === 'active').length || 0;
      const completed = projects?.filter((p) => p.status !== 'active').length || 0;

      return {
        total: projects?.length || 0,
        active,
        completed,
      };
    },
    staleTime: 5 * 60 * 1000,
  });

  // Query de receitas/despesas vencidas
  const { data: overdueItems, isLoading: isLoadingOverdue } = useQuery({
    queryKey: ["overdue-items"],
    queryFn: async () => {
      const today = format(new Date(), 'yyyy-MM-dd');

      const { data: overdueRevenues } = await supabase
        .from("revenues")
        .select("id, project, amount, due_date, client_id, clients(name)")
        .lt("due_date", today)
        .neq("status", "Pago")
        .order("due_date", { ascending: true });

      const { data: overdueExpenses } = await supabase
        .from("expenses")
        .select("id, description, amount, due_date")
        .lt("due_date", today)
        .neq("status", "Pago")
        .order("due_date", { ascending: true });

      return {
        revenues: overdueRevenues || [],
        expenses: overdueExpenses || [],
      };
    },
    staleTime: 2 * 60 * 1000, // 2 minutos
  });

  return {
    quarterlyData: quarterlyData || [],
    newClientsByQuarter: newClientsByQuarter || {},
    inactiveClients: inactiveClients || [],
    marketingExpensesByQuarter: marketingExpensesByQuarter || {},
    clientsAnalysis: clientsAnalysis || [],
    projectsStats: projectsStats || { total: 0, active: 0, completed: 0 },
    overdueItems: overdueItems || { revenues: [], expenses: [] },
    isLoading:
      isLoadingQuarterly ||
      isLoadingNewClients ||
      isLoadingInactive ||
      isLoadingMarketing ||
      isLoadingClients ||
      isLoadingProjects ||
      isLoadingOverdue,
  };
};
