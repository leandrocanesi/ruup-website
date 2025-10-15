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
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle>
          Evolução {periodLabels[periodType]} - Operacional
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
                stroke="hsl(142, 76%, 36%)"
                strokeWidth={3}
                dot={{ fill: "hsl(142, 76%, 36%)", r: 5 }}
                connectNulls={false}
              />
              
              {/* Despesa Realizada */}
              <Line
                type="monotone"
                dataKey="Despesa"
                stroke="hsl(0, 72%, 51%)"
                strokeWidth={3}
                dot={{ fill: "hsl(0, 72%, 51%)", r: 5 }}
                connectNulls={false}
              />
              
              {/* Saldo Realizado */}
              <Line
                type="monotone"
                dataKey="Saldo"
                stroke="hsl(200, 80%, 45%)"
                strokeWidth={3}
                dot={{ fill: "hsl(200, 80%, 45%)", r: 5 }}
                connectNulls={false}
              />
              
              {/* Receita Planejada */}
              <Line
                type="monotone"
                dataKey="Receita Planejada"
                stroke="hsl(142, 76%, 36%)"
                strokeWidth={2.5}
                strokeOpacity={0.5}
                strokeDasharray="8 4"
                dot={{ fill: "hsl(142, 76%, 36%)", r: 4, fillOpacity: 0.5 }}
                connectNulls={false}
              />
              
              {/* Despesa Planejada */}
              <Line
                type="monotone"
                dataKey="Despesa Planejada"
                stroke="hsl(0, 72%, 51%)"
                strokeWidth={2.5}
                strokeOpacity={0.5}
                strokeDasharray="8 4"
                dot={{ fill: "hsl(0, 72%, 51%)", r: 4, fillOpacity: 0.5 }}
                connectNulls={false}
              />
              
              {/* Saldo Planejado */}
              <Line
                type="monotone"
                dataKey="Saldo Planejado"
                stroke="hsl(200, 80%, 45%)"
                strokeWidth={2.5}
                strokeOpacity={0.5}
                strokeDasharray="8 4"
                dot={{ fill: "hsl(200, 80%, 45%)", r: 4, fillOpacity: 0.5 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};
