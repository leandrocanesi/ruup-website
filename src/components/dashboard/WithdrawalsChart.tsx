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

interface WithdrawalsChartProps {
  year: number;
}

export const WithdrawalsChart = ({ year }: WithdrawalsChartProps) => {
  const [periodType, setPeriodType] = useState<PeriodType>('monthly');
  
  const { data, isLoading } = useRevenueExpenseByPeriod(year, periodType);

  const chartData = data?.map((p) => {
    const grossBalance = p.balance + p.withdrawals;

    if (p.isFuture) {
      return {
        period: p.period,
        "Retiradas Planejadas": p.withdrawals,
        "Saldo Bruto Planejado": grossBalance,
        Retiradas: null,
        "Saldo Bruto": null,
      };
    } else {
      return {
        period: p.period,
        Retiradas: p.withdrawals,
        "Saldo Bruto": grossBalance,
        "Retiradas Planejadas": null,
        "Saldo Bruto Planejado": null,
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
          Retiradas e Saldo Bruto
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
              type="withdrawals" 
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
                  
                  {/* Retiradas Realizadas */}
                  <Line
                    type="monotone"
                    dataKey="Retiradas"
                    stroke="hsl(210, 85%, 20%)"
                    strokeWidth={3}
                    dot={{ fill: "hsl(210, 85%, 20%)", r: 5 }}
                    connectNulls={false}
                  />
                  
                  {/* Saldo Bruto Realizado */}
                  <Line
                    type="monotone"
                    dataKey="Saldo Bruto"
                    stroke="hsl(32, 97%, 49%)"
                    strokeWidth={3}
                    dot={{ fill: "hsl(32, 97%, 49%)", r: 5 }}
                    connectNulls={false}
                  />
                  
                  {/* Retiradas Planejadas */}
                  <Line
                    type="monotone"
                    dataKey="Retiradas Planejadas"
                    stroke="hsl(220, 10%, 40%)"
                    strokeWidth={2.5}
                    strokeOpacity={0.7}
                    strokeDasharray="8 4"
                    dot={{ fill: "hsl(220, 10%, 40%)", r: 4, fillOpacity: 0.6 }}
                    connectNulls={false}
                  />
                  
                  {/* Saldo Bruto Planejado */}
                  <Line
                    type="monotone"
                    dataKey="Saldo Bruto Planejado"
                    stroke="hsl(220, 10%, 40%)"
                    strokeWidth={2.5}
                    strokeOpacity={0.7}
                    strokeDasharray="8 4"
                    dot={{ fill: "hsl(220, 10%, 40%)", r: 4, fillOpacity: 0.6 }}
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
