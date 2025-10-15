import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";
import { formatCurrency, formatPercentage } from "@/lib/kpi-calculations";
import { useRevenueExpenseByPeriod, PeriodType } from "@/hooks/useRevenueExpenseByPeriod";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RevenueExpenseChartProps {
  year: number;
}

export const RevenueExpenseChart = ({ year }: RevenueExpenseChartProps) => {
  const [periodType, setPeriodType] = useState<PeriodType>('quarterly');
  
  const { data, isLoading } = useRevenueExpenseByPeriod(year, periodType);

  const chartData = data?.map((p) => {
    const baseData = {
      period: p.period,
      isFuture: p.isFuture,
      isCurrentPeriod: p.isCurrentPeriod,
    };

    if (p.isFuture) {
      return {
        ...baseData,
        "Receita Planejada": p.revenue,
        "Despesa Planejada": p.expenses,
        "Retiradas Planejadas": p.withdrawals,
        "Saldo Planejado": p.balance,
        "Margem % Planejada": p.margin,
        Receita: null,
        Despesa: null,
        Retiradas: null,
        Saldo: null,
        "Margem %": null,
      };
    } else {
      return {
        ...baseData,
        Receita: p.revenue,
        Despesa: p.expenses,
        Retiradas: p.withdrawals,
        Saldo: p.balance,
        "Margem %": p.margin,
        "Receita Planejada": null,
        "Despesa Planejada": null,
        "Retiradas Planejadas": null,
        "Saldo Planejado": null,
        "Margem % Planejada": null,
      };
    }
  }) || [];

  const periodLabels = {
    monthly: 'Mensal',
    quarterly: 'Trimestral',
    semester: 'Semestral',
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle>
          Evolução {periodLabels[periodType]} - Receita vs Despesa
        </CardTitle>
        
        <Select value={periodType} onValueChange={(v) => setPeriodType(v as PeriodType)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="monthly">Mensal</SelectItem>
            <SelectItem value="quarterly">Trimestral</SelectItem>
            <SelectItem value="semester">Semestral</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      
      <CardContent>
        {isLoading ? (
          <div className="h-[350px] flex items-center justify-center">
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={420}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              
              <XAxis 
                dataKey="period" 
                className="text-xs"
              />
              
              <YAxis 
                yAxisId="left"
                tickFormatter={(value) => formatCurrency(value)}
                className="text-xs"
              />
              
              <YAxis 
                yAxisId="right"
                orientation="right"
                tickFormatter={(value) => formatPercentage(value)}
                className="text-xs"
              />
              
              <Tooltip 
                formatter={(value: any, name: string) => {
                  if (name.includes("Margem %")) return [formatPercentage(value), name];
                  return [formatCurrency(value), name];
                }}
                labelFormatter={(label) => {
                  const dataPoint = chartData.find(d => d.period === label);
                  if (dataPoint?.isFuture) return `${label} (Planejado)`;
                  if (dataPoint?.isCurrentPeriod) return `${label} (Em Andamento)`;
                  return label;
                }}
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px",
                }}
              />
              
              <Legend />
              
              {/* Linhas de dados realizados (passado) */}
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="Receita"
                stroke="hsl(142, 76%, 36%)"
                strokeWidth={3}
                dot={{ fill: "hsl(142, 76%, 36%)", r: 5 }}
                activeDot={{ r: 7 }}
                connectNulls={false}
              />
              
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="Despesa"
                stroke="hsl(0, 72%, 51%)"
                strokeWidth={3}
                dot={{ fill: "hsl(0, 72%, 51%)", r: 5 }}
                activeDot={{ r: 7 }}
                connectNulls={false}
              />
              
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="Retiradas"
                stroke="hsl(280, 65%, 60%)"
                strokeWidth={2.5}
                dot={{ fill: "hsl(280, 65%, 60%)", r: 4 }}
                activeDot={{ r: 6 }}
                connectNulls={false}
              />
              
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="Saldo"
                stroke="hsl(200, 80%, 45%)"
                strokeWidth={3}
                dot={{ fill: "hsl(200, 80%, 45%)", r: 5 }}
                activeDot={{ r: 7 }}
                connectNulls={false}
              />
              
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="Margem %"
                stroke="hsl(24, 95%, 53%)"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: "hsl(24, 95%, 53%)", r: 4 }}
                connectNulls={false}
              />
              
              {/* Linhas de dados planejados (futuro) */}
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="Receita Planejada"
                stroke="hsl(142, 76%, 36%)"
                strokeWidth={2.5}
                strokeOpacity={0.5}
                strokeDasharray="8 4"
                dot={{ fill: "hsl(142, 76%, 36%)", r: 4, fillOpacity: 0.5 }}
                connectNulls={false}
              />
              
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="Despesa Planejada"
                stroke="hsl(0, 72%, 51%)"
                strokeWidth={2.5}
                strokeOpacity={0.5}
                strokeDasharray="8 4"
                dot={{ fill: "hsl(0, 72%, 51%)", r: 4, fillOpacity: 0.5 }}
                connectNulls={false}
              />
              
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="Retiradas Planejadas"
                stroke="hsl(280, 65%, 60%)"
                strokeWidth={2}
                strokeOpacity={0.5}
                strokeDasharray="8 4"
                dot={{ fill: "hsl(280, 65%, 60%)", r: 3, fillOpacity: 0.5 }}
                connectNulls={false}
              />
              
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="Saldo Planejado"
                stroke="hsl(200, 80%, 45%)"
                strokeWidth={2.5}
                strokeOpacity={0.5}
                strokeDasharray="8 4"
                dot={{ fill: "hsl(200, 80%, 45%)", r: 4, fillOpacity: 0.5 }}
                connectNulls={false}
              />
              
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="Margem % Planejada"
                stroke="hsl(24, 95%, 53%)"
                strokeWidth={1.5}
                strokeOpacity={0.5}
                strokeDasharray="6 6"
                dot={{ fill: "hsl(24, 95%, 53%)", r: 3, fillOpacity: 0.5 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};
