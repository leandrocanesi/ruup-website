import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, DollarSign, Users } from "lucide-react";
import { formatCurrency } from "@/lib/kpi-calculations";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface OverdueRevenue {
  id: string;
  project: string;
  amount: number;
  due_date: string;
  clients: { name: string } | null;
}

interface OverdueExpense {
  id: string;
  description: string;
  amount: number;
  due_date: string;
}

interface AlertsCardProps {
  overdueRevenues: OverdueRevenue[];
  overdueExpenses: OverdueExpense[];
  clientsAtRisk: number;
}

export const AlertsCard = ({
  overdueRevenues,
  overdueExpenses,
  clientsAtRisk,
}: AlertsCardProps) => {
  const totalAlerts = overdueRevenues.length + overdueExpenses.length + (clientsAtRisk > 0 ? 1 : 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Alertas & Pendências</CardTitle>
          <Badge variant={totalAlerts > 0 ? "destructive" : "secondary"}>
            {totalAlerts} {totalAlerts === 1 ? "alerta" : "alertas"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          {totalAlerts === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-8">
              <AlertTriangle className="h-12 w-12 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                Nenhum alerta no momento
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {overdueRevenues.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-destructive" />
                    Receitas Vencidas ({overdueRevenues.length})
                  </h4>
                  {overdueRevenues.slice(0, 5).map((revenue) => (
                    <div
                      key={revenue.id}
                      className="flex items-start justify-between p-2 rounded-md bg-muted/50 text-sm"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{revenue.project}</p>
                        <p className="text-xs text-muted-foreground">
                          {revenue.clients?.name || "Cliente não especificado"}
                        </p>
                        <p className="text-xs text-destructive">
                          Venceu em {format(new Date(revenue.due_date), "dd/MM/yyyy", { locale: ptBR })}
                        </p>
                      </div>
                      <Badge variant="destructive" className="ml-2">
                        {formatCurrency(revenue.amount)}
                      </Badge>
                    </div>
                  ))}
                  {overdueRevenues.length > 5 && (
                    <p className="text-xs text-muted-foreground text-center">
                      +{overdueRevenues.length - 5} receitas vencidas
                    </p>
                  )}
                </div>
              )}

              {overdueExpenses.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-destructive" />
                    Despesas Vencidas ({overdueExpenses.length})
                  </h4>
                  {overdueExpenses.slice(0, 5).map((expense) => (
                    <div
                      key={expense.id}
                      className="flex items-start justify-between p-2 rounded-md bg-muted/50 text-sm"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{expense.description}</p>
                        <p className="text-xs text-destructive">
                          Venceu em {format(new Date(expense.due_date), "dd/MM/yyyy", { locale: ptBR })}
                        </p>
                      </div>
                      <Badge variant="destructive" className="ml-2">
                        {formatCurrency(expense.amount)}
                      </Badge>
                    </div>
                  ))}
                  {overdueExpenses.length > 5 && (
                    <p className="text-xs text-muted-foreground text-center">
                      +{overdueExpenses.length - 5} despesas vencidas
                    </p>
                  )}
                </div>
              )}

              {clientsAtRisk > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <Users className="h-4 w-4 text-yellow-600" />
                    Clientes em Risco de Churn
                  </h4>
                  <div className="p-2 rounded-md bg-muted/50 text-sm">
                    <p className="font-medium">{clientsAtRisk} {clientsAtRisk === 1 ? "cliente" : "clientes"} sem atividade há 6+ meses</p>
                    <p className="text-xs text-muted-foreground">
                      Considere reativar relacionamento
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
