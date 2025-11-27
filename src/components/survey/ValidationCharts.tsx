import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

interface ValidationChartsProps {
  stats: any;
  section?: "profile" | "analytics" | "all";
  responses?: any[];
}

export const ValidationCharts = ({ stats, section = "all", responses }: ValidationChartsProps) => {
  if (!stats) return null;

  const frequencyData = [
    { name: "Diariamente", value: stats.daily_users || 0 },
    { name: "Semanalmente", value: stats.weekly_users || 0 },
    { name: "Mensalmente", value: stats.monthly_users || 0 },
    { name: "Raramente", value: stats.rarely_users || 0 },
  ];

  const clarityData = [
    { name: "Sim", value: stats.clear_business || 0 },
    { name: "Parcialmente", value: stats.partial_clarity || 0 },
    { name: "Não", value: stats.no_clarity || 0 },
  ];

  const relevanceData = [
    { name: "Muito relevante", value: stats.very_relevant || 0 },
    { name: "Relevante", value: stats.relevant || 0 },
    { name: "Pouco relevante", value: stats.low_relevant || 0 },
    { name: "Não relevante", value: stats.not_relevant || 0 },
  ];

  const budgetData = [
    { name: "Até R$ 1k", value: stats.budget_up_to_1k || 0 },
    { name: "R$ 1k-5k", value: stats.budget_1k_5k || 0 },
    { name: "R$ 5k-10k", value: stats.budget_5k_10k || 0 },
    { name: "R$ 10k-15k", value: stats.budget_10k_15k || 0 },
    { name: "R$ 15k-20k", value: stats.budget_15k_20k || 0 },
    { name: "R$ 20k+", value: stats.budget_above_20k || 0 },
  ];

  const organizationData = [
    { name: "Muito organizados", value: stats.very_organized || 0 },
    { name: "Parcialmente", value: stats.partially_organized || 0 },
    { name: "Muito dispersos", value: stats.very_dispersed || 0 },
  ];

  const formatData = [
    { name: "Projeto pontual", value: stats.pontual_preference || 0 },
    { name: "Serviço contínuo", value: stats.continuous_preference || 0 },
  ];

  const roleData = [
    { name: "Proprietário/Sócio", value: stats.role_owner || 0 },
    { name: "Diretor(a)", value: stats.role_director || 0 },
    { name: "Gerente", value: stats.role_manager || 0 },
    { name: "Coordenador(a)", value: stats.role_coordinator || 0 },
    { name: "Analista", value: stats.role_analyst || 0 },
    { name: "Outro", value: (stats.role_assistant || 0) + (stats.role_other || 0) },
  ].filter(d => d.value > 0);

  const sectorData = [
    { name: "Tecnologia", value: stats.sector_tech || 0 },
    { name: "Serviços", value: stats.sector_services || 0 },
    { name: "Indústria", value: stats.sector_industry || 0 },
    { name: "Comércio", value: stats.sector_commerce || 0 },
    { name: "Saúde", value: stats.sector_health || 0 },
    { name: "Educação", value: stats.sector_education || 0 },
    { name: "Financeiro", value: stats.sector_finance || 0 },
    { name: "Agronegócio", value: stats.sector_agro || 0 },
    { name: "Outro", value: stats.sector_other || 0 },
  ].filter(d => d.value > 0);

  const companySizeData = [
    { name: "1", value: stats.size_1 || 0 },
    { name: "2-9", value: stats.size_2_9 || 0 },
    { name: "10-49", value: stats.size_10_49 || 0 },
    { name: "50-249", value: stats.size_50_249 || 0 },
    { name: "250-499", value: stats.size_250_499 || 0 },
    { name: "500+", value: stats.size_500_plus || 0 },
  ].filter(d => d.value > 0);

  // Processar dados de arrays (ferramentas e prioridades)
  const toolsData = responses ? (() => {
    const toolsCount: Record<string, number> = {};
    responses.forEach((response: any) => {
      if (response.tools_used && Array.isArray(response.tools_used)) {
        response.tools_used.forEach((tool: string) => {
          toolsCount[tool] = (toolsCount[tool] || 0) + 1;
        });
      }
    });
    return Object.entries(toolsCount)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  })() : [];

  const prioritiesData = responses ? (() => {
    const prioritiesCount: Record<string, number> = {};
    responses.forEach((response: any) => {
      if (response.priorities && Array.isArray(response.priorities)) {
        response.priorities.forEach((priority: string) => {
          prioritiesCount[priority] = (prioritiesCount[priority] || 0) + 1;
        });
      }
    });
    return Object.entries(prioritiesCount)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  })() : [];

  // Definir quais gráficos mostrar baseado na seção
  const showProfile = section === "profile" || section === "all";
  const showAnalytics = section === "analytics" || section === "all";

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {/* Frequência de Uso */}
      {showAnalytics && (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Frequência de Uso de Dados</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={frequencyData} cx="50%" cy="50%" labelLine={false} outerRadius={80} fill="hsl(var(--primary))" dataKey="value">
                {frequencyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
      )}

      {/* Clareza sobre o Negócio */}
      {showAnalytics && (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Clareza sobre o Negócio</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={clarityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="hsl(var(--primary))" />
            </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
      )}

      {/* Relevância do Serviço */}
      {showAnalytics && (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Relevância do Serviço</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={relevanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="hsl(var(--chart-2))" />
            </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
      )}

      {/* Faixas de Orçamento */}
      {showAnalytics && (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Faixas de Orçamento</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={budgetData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="hsl(var(--chart-3))" />
            </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
      )}

      {/* Nível de Organização */}
      {showAnalytics && (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Nível de Organização</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={organizationData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="hsl(var(--primary))" dataKey="value">
                {organizationData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
      )}

      {/* Preferência de Formato */}
      {showAnalytics && (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Preferência de Formato</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={formatData} cx="50%" cy="50%" labelLine={false} outerRadius={80} fill="hsl(var(--primary))" dataKey="value" label>
                {formatData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
      )}

      {/* Função (Role) */}
      {showProfile && roleData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Função</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={roleData} cx="50%" cy="50%" labelLine={false} outerRadius={80} fill="hsl(var(--primary))" dataKey="value">
                  {roleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Setor */}
      {showProfile && sectorData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Setor</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={sectorData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={100} />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-4))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Porte da Empresa */}
      {showProfile && companySizeData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Porte da Empresa</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={companySizeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-5))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Ferramentas Utilizadas */}
      {showAnalytics && toolsData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ferramentas Utilizadas</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={toolsData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={120} />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-1))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Prioridades */}
      {showAnalytics && prioritiesData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Prioridades</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={prioritiesData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={120} />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-2))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
