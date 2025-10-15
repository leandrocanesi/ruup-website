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

  const chartData = data?.map((p) => ({
    period: p.period,
    Receita: p.revenue,
    Despesa: p.expenses,
    "Margem %": p.margin,
  })) || [];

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
          <ResponsiveContainer width="100%" height={350}>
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
                  if (name === "Margem %") return [formatPercentage(value), name];
                  return [formatCurrency(value), name];
                }}
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px",
                }}
              />
              
              <Legend />
              
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="Receita"
                stroke="hsl(var(--primary))"
                strokeWidth={3}
                dot={{ fill: "hsl(var(--primary))", r: 5 }}
                activeDot={{ r: 7 }}
              />
              
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="Despesa"
                stroke="hsl(var(--destructive))"
                strokeWidth={3}
                dot={{ fill: "hsl(var(--destructive))", r: 5 }}
                activeDot={{ r: 7 }}
              />
              
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="Margem %"
                stroke="hsl(var(--accent-foreground))"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: "hsl(var(--accent-foreground))", r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};
