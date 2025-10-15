import { useState, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStrategicMetrics } from "@/hooks/useStrategicMetrics";
import { ExecutiveKPICards } from "@/components/dashboard/ExecutiveKPICards";
import { QuarterlyRevenueExpenseChart } from "@/components/dashboard/QuarterlyRevenueExpenseChart";
import { KPITrendChart } from "@/components/dashboard/KPITrendChart";
import { ClientProjectAnalysis } from "@/components/dashboard/ClientProjectAnalysis";
import { ForecastCard } from "@/components/dashboard/ForecastCard";
import { NPSCard } from "@/components/dashboard/NPSCard";
import { AlertsCard } from "@/components/dashboard/AlertsCard";
import {
  calculateCAC,
  calculateLTV,
  calculateChurnRate,
  calculateOperationalMargin,
  calculateQoQGrowth,
  getCurrentQuarter,
} from "@/lib/kpi-calculations";

export default function MainPage() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const {
    quarterlyData,
    newClientsByQuarter,
    inactiveClients,
    marketingExpensesByQuarter,
    clientsAnalysis,
    projectsStats,
    overdueItems,
    isLoading,
  } = useStrategicMetrics(selectedYear);

  // Cálculos dos KPIs principais
  const kpis = useMemo(() => {
    if (isLoading || quarterlyData.length === 0) {
      return {
        annualBalance: 0,
        operationalMargin: 0,
        yearProjection: 0,
        ltvCacRatio: 0,
        qoqGrowth: 0,
        activeClients: 0,
        currentQuarterProjection: 0,
        financialRunway: 0,
        currentProgress: 0,
        churnRate: 0,
        topClients: [],
        kpiTrendData: [],
      };
    }

    // Saldo Anual Realizado
    const annualRevenue = quarterlyData.reduce((sum, q) => sum + q.revenue, 0);
    const annualExpenses = quarterlyData.reduce((sum, q) => sum + q.expenses, 0);
    const annualBalance = annualRevenue - annualExpenses;

    // Margem Operacional
    const operationalMargin = calculateOperationalMargin(annualRevenue, annualExpenses);

    // CAC e LTV médios do ano
    const totalNewClients = Object.values(newClientsByQuarter).reduce((sum, n) => sum + n, 0);
    const totalMarketingExpenses = Object.values(marketingExpensesByQuarter).reduce(
      (sum, e) => sum + e,
      0
    );
    const averageCAC = calculateCAC(totalMarketingExpenses, totalNewClients);

    // LTV médio por cliente ativo
    const activeClientsData = clientsAnalysis.filter((c) => {
      const monthsSinceLastActivity =
        (new Date().getTime() - c.lastActivityDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
      return monthsSinceLastActivity < 6;
    });

    const averageLTV =
      activeClientsData.length > 0
        ? activeClientsData.reduce((sum, c) => {
            const relationshipMonths = Math.max(
              1,
              (new Date().getTime() - c.firstRevenueDate.getTime()) / (1000 * 60 * 60 * 24 * 30)
            );
            return sum + calculateLTV(c.totalRevenue, relationshipMonths);
          }, 0) / activeClientsData.length
        : 0;

    const ltvCacRatio = averageCAC > 0 ? averageLTV / averageCAC : 0;

    // Crescimento QoQ (último trimestre vs penúltimo)
    const currentQ = getCurrentQuarter();
    const currentQIndex = quarterlyData.findIndex((q) => q.quarter === currentQ);
    const qoqGrowth =
      currentQIndex > 0
        ? calculateQoQGrowth(
            quarterlyData[currentQIndex].revenue,
            quarterlyData[currentQIndex - 1].revenue
          )
        : 0;

    // Clientes Ativos
    const activeClients = activeClientsData.length;

    // Projeção do trimestre atual e do ano
    const currentQuarterRevenue = quarterlyData.find((q) => q.quarter === currentQ)?.revenue || 0;
    const averageQuarterlyRevenue = annualRevenue / quarterlyData.filter((q) => q.revenue > 0).length;
    const currentQuarterProjection = currentQuarterRevenue > 0 ? currentQuarterRevenue * 1.1 : averageQuarterlyRevenue;
    
    const completedQuarters = quarterlyData.filter((q) => q.revenue > 0).length;
    const yearProjection = completedQuarters > 0 
      ? (annualRevenue / completedQuarters) * 4 
      : averageQuarterlyRevenue * 4;

    // Runway Financeiro (meses de operação com saldo atual)
    const monthlyBurnRate = annualExpenses / 12;
    const financialRunway = monthlyBurnRate > 0 ? Math.floor(annualBalance / monthlyBurnRate) : 0;

    // Progresso do ano (em % de quarters completados)
    const currentMonth = new Date().getMonth();
    const currentProgress = ((currentMonth + 1) / 12) * 100;

    // Churn Rate
    const totalClients = clientsAnalysis.length;
    const churnRate = calculateChurnRate(inactiveClients.length, totalClients);

    // Top Clientes
    const topClients = clientsAnalysis.slice(0, 5);

    // Dados de tendência de KPIs por trimestre
    const kpiTrendData = quarterlyData.map((q, idx) => {
      const qNewClients = newClientsByQuarter[q.quarter] || 0;
      const qMarketingExpenses = marketingExpensesByQuarter[q.quarter] || 0;
      const qCAC = calculateCAC(qMarketingExpenses, qNewClients);

      // LTV aproximado para o trimestre (baseado em clientes ativos no período)
      const qLTV = averageLTV; // Simplificado - usar LTV médio

      return {
        quarter: q.quarter,
        cac: qCAC,
        ltv: qLTV,
        margin: q.margin,
      };
    });

    return {
      annualBalance,
      operationalMargin,
      yearProjection,
      ltvCacRatio,
      qoqGrowth,
      activeClients,
      currentQuarterProjection,
      financialRunway,
      currentProgress,
      churnRate,
      topClients,
      kpiTrendData,
    };
  }, [
    quarterlyData,
    newClientsByQuarter,
    inactiveClients,
    marketingExpensesByQuarter,
    clientsAnalysis,
    isLoading,
  ]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header com seletor de ano */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard Estratégico</h1>
          <p className="text-muted-foreground">
            Visão anual e trimestral dos principais indicadores
          </p>
        </div>
        <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(Number(v))}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={currentYear.toString()}>{currentYear}</SelectItem>
            <SelectItem value={(currentYear - 1).toString()}>{currentYear - 1}</SelectItem>
            <SelectItem value={(currentYear + 1).toString()}>{currentYear + 1}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Cards de KPIs Executivos */}
      <ExecutiveKPICards
        annualBalance={kpis.annualBalance}
        operationalMargin={kpis.operationalMargin}
        yearProjection={kpis.yearProjection}
        ltvCacRatio={kpis.ltvCacRatio}
        qoqGrowth={kpis.qoqGrowth}
        activeClients={kpis.activeClients}
      />

      {/* Gráficos principais */}
      <div className="grid gap-4 md:grid-cols-2">
        <QuarterlyRevenueExpenseChart data={quarterlyData} />
        <KPITrendChart data={kpis.kpiTrendData} />
      </div>

      {/* Análises e Projeções */}
      <div className="grid gap-4 md:grid-cols-2">
        <ClientProjectAnalysis
          activeClients={kpis.activeClients}
          newClients={Object.values(newClientsByQuarter).reduce((sum, n) => sum + n, 0)}
          totalProjects={projectsStats.total}
          churnRate={kpis.churnRate}
          topClients={kpis.topClients}
        />
        <ForecastCard
          currentQuarterProjection={kpis.currentQuarterProjection}
          yearEndProjection={kpis.yearProjection}
          financialRunway={kpis.financialRunway}
          currentProgress={kpis.currentProgress}
        />
      </div>

      {/* NPS e Alertas */}
      <div className="grid gap-4 md:grid-cols-2">
        <NPSCard />
        <AlertsCard
          overdueRevenues={overdueItems.revenues}
          overdueExpenses={overdueItems.expenses}
          clientsAtRisk={inactiveClients.length}
        />
      </div>
    </div>
  );
}
