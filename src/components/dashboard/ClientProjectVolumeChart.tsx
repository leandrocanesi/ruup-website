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
import { useClientProjectVolume, PeriodType } from "@/hooks/useClientProjectVolume";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ClientProjectVolumeChartProps {
  year: number;
}

export const ClientProjectVolumeChart = ({ year }: ClientProjectVolumeChartProps) => {
  const [periodType, setPeriodType] = useState<PeriodType>('monthly');
  
  const { data, isLoading } = useClientProjectVolume(year, periodType);

  const chartData = data?.map((p) => ({
    period: p.period,
    "Clientes": p.clientCount,
    "Projetos": p.projectCount,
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
          Evolução {periodLabels[periodType]} - Volume de Clientes e Projetos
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
              <YAxis className="text-xs" />
              
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px",
                }}
              />
              
              <Legend />
              
              {/* Linha de Clientes */}
              <Line
                type="monotone"
                dataKey="Clientes"
                stroke="hsl(220, 70%, 50%)"
                strokeWidth={3}
                dot={{ fill: "hsl(220, 70%, 50%)", r: 5 }}
                activeDot={{ r: 7 }}
              />
              
              {/* Linha de Projetos */}
              <Line
                type="monotone"
                dataKey="Projetos"
                stroke="hsl(340, 75%, 55%)"
                strokeWidth={3}
                dot={{ fill: "hsl(340, 75%, 55%)", r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};
