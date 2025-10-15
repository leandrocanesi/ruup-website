import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { formatCurrency, formatPercentage } from "@/lib/kpi-calculations";

interface KPITrendData {
  quarter: string;
  cac: number;
  ltv: number;
  margin: number;
}

interface KPITrendChartProps {
  data: KPITrendData[];
}

export const KPITrendChart = ({ data }: KPITrendChartProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tendência de Indicadores Estratégicos</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={data}>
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
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="cac"
              name="CAC"
              stroke="hsl(var(--destructive))"
              strokeWidth={2}
              dot={{ fill: "hsl(var(--destructive))", r: 4 }}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="ltv"
              name="LTV"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={{ fill: "hsl(var(--primary))", r: 4 }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="margin"
              name="Margem %"
              stroke="hsl(var(--accent-foreground))"
              strokeWidth={2}
              dot={{ fill: "hsl(var(--accent-foreground))", r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
