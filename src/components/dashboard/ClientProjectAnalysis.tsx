import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Users, TrendingUp, FolderKanban, AlertTriangle } from "lucide-react";
import { formatCurrency, formatPercentage } from "@/lib/kpi-calculations";
import type { ClientData } from "@/hooks/useStrategicMetrics";

interface ClientProjectAnalysisProps {
  activeClients: number;
  newClients: number;
  totalProjects: number;
  churnRate: number;
  topClients: ClientData[];
}

export const ClientProjectAnalysis = ({
  activeClients,
  newClients,
  totalProjects,
  churnRate,
  topClients,
}: ClientProjectAnalysisProps) => {
  const topClientsData = topClients.slice(0, 5).map((c) => ({
    name: c.name.length > 15 ? c.name.substring(0, 15) + "..." : c.name,
    revenue: c.totalRevenue,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Análise de Clientes & Projetos</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>Clientes Ativos</span>
            </div>
            <div className="text-2xl font-bold">{activeClients}</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              <span>Novos Clientes</span>
            </div>
            <div className="text-2xl font-bold">{newClients}</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FolderKanban className="h-4 w-4" />
              <span>Total Projetos</span>
            </div>
            <div className="text-2xl font-bold">{totalProjects}</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertTriangle className="h-4 w-4" />
              <span>Churn Rate</span>
            </div>
            <div className="text-2xl font-bold">{formatPercentage(churnRate)}</div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-3">Top 5 Clientes por Receita</h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={topClientsData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis type="number" tickFormatter={(value) => formatCurrency(value)} className="text-xs" />
              <YAxis type="category" dataKey="name" width={100} className="text-xs" />
              <Tooltip 
                formatter={(value: any) => formatCurrency(value)}
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px",
                }}
              />
              <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
