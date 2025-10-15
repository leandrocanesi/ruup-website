import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Line, ComposedChart } from "recharts";
import { formatCurrency, formatPercentage } from "@/lib/kpi-calculations";
import type { QuarterlyData } from "@/hooks/useStrategicMetrics";

interface QuarterlyRevenueExpenseChartProps {
  data: QuarterlyData[];
}

export const QuarterlyRevenueExpenseChart = ({ data }: QuarterlyRevenueExpenseChartProps) => {
  const chartData = data.map((q) => ({
    quarter: q.quarter,
    Receita: q.revenue,
    Despesa: q.expenses,
    "Margem %": q.margin,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Evolução Trimestral - Receita vs Despesa</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="quarter" 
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
            <Bar 
              yAxisId="left"
              dataKey="Receita" 
              fill="hsl(var(--primary))" 
              radius={[4, 4, 0, 0]}
            />
            <Bar 
              yAxisId="left"
              dataKey="Despesa" 
              fill="hsl(var(--destructive))" 
              radius={[4, 4, 0, 0]}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="Margem %"
              stroke="hsl(var(--accent-foreground))"
              strokeWidth={2}
              dot={{ fill: "hsl(var(--accent-foreground))", r: 4 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
