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
import { formatCurrency } from "@/lib/kpi-calculations";
import { useRevenueExpenseByPeriod, PeriodType } from "@/hooks/useRevenueExpenseByPeriod";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MonthlyAverageCards } from "./MonthlyAverageCards";

interface OperationalChartProps {
  year: number;
}

export const OperationalChart = ({ year }: OperationalChartProps) => {
  const [periodType, setPeriodType] = useState<PeriodType>('monthly');
  
  const { data, isLoading } = useRevenueExpenseByPeriod(year, periodType);

  const chartData = data?.map((p) => {
    if (p.isFuture) {
      return {
        period: p.period,
        "Receita Planejada": p.revenue,
        "Despesa Planejada": p.expenses,
        "Saldo Planejado": p.balance,
        Receita: null,
        Despesa: null,
        Saldo: null,
      };
    } else {
      return {
        period: p.period,
        Receita: p.revenue,
        Despesa: p.expenses,
        Saldo: p.balance,
        "Receita Planejada": null,
        "Despesa Planejada": null,
        "Saldo Planejado": null,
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
      <CardHeader className="space-y-0 pb-4">
        <CardTitle className="text-xl font-bold mb-4">
          Operacional
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Coluna Esquerda: Média Mensal */}
          <div className="space-y-3 w-full lg:w-64 flex-shrink-0">
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">
              Média {periodLabels[periodType]}
            </h3>
            <MonthlyAverageCards 
              data={data} 
              type="operational" 
              isLoading={isLoading} 
            />
          </div>
          
          {/* Coluna Direita: Evolução */}
          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-muted-foreground">
                Evolução {periodLabels[periodType]}
              </h3>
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
            </div>
            
            {isLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                <p className="text-muted-foreground">Carregando...</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="period" className="text-xs" />
                  <YAxis tickFormatter={(value) => formatCurrency(value)} className="text-xs" />
                  
                  <Tooltip 
                    formatter={(value: any) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                  
                  <Legend />
                  
                  {/* Receita Realizada */}
                  <Line
                    type="monotone"
                    dataKey="Receita"
                    stroke="hsl(142, 70%, 40%)"
                    strokeWidth={3}
                    dot={{ fill: "hsl(142, 70%, 40%)", r: 5 }}
                    connectNulls={false}
                  />
                  
                  {/* Despesa Realizada */}
                  <Line
                    type="monotone"
                    dataKey="Despesa"
                    stroke="hsl(32, 97%, 49%)"
                    strokeWidth={3}
                    dot={{ fill: "hsl(32, 97%, 49%)", r: 5 }}
                    connectNulls={false}
                  />
                  
                  {/* Saldo Realizado */}
                  <Line
                    type="monotone"
                    dataKey="Saldo"
                    stroke="hsl(196, 63%, 30%)"
                    strokeWidth={3}
                    dot={{ fill: "hsl(196, 63%, 30%)", r: 5 }}
                    connectNulls={false}
                  />
                  
                  {/* Receita Planejada */}
                  <Line
                    type="monotone"
                    dataKey="Receita Planejada"
                    stroke="hsl(220, 10%, 50%)"
                    strokeWidth={2.5}
                    strokeOpacity={0.7}
                    strokeDasharray="8 4"
                    dot={{ fill: "hsl(220, 10%, 50%)", r: 4, fillOpacity: 0.6 }}
                    connectNulls={false}
                  />
                  
                  {/* Despesa Planejada */}
                  <Line
                    type="monotone"
                    dataKey="Despesa Planejada"
                    stroke="hsl(220, 10%, 50%)"
                    strokeWidth={2.5}
                    strokeOpacity={0.7}
                    strokeDasharray="8 4"
                    dot={{ fill: "hsl(220, 10%, 50%)", r: 4, fillOpacity: 0.6 }}
                    connectNulls={false}
                  />
                  
                  {/* Saldo Planejado */}
                  <Line
                    type="monotone"
                    dataKey="Saldo Planejado"
                    stroke="hsl(220, 10%, 50%)"
                    strokeWidth={2.5}
                    strokeOpacity={0.7}
                    strokeDasharray="8 4"
                    dot={{ fill: "hsl(220, 10%, 50%)", r: 4, fillOpacity: 0.6 }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
