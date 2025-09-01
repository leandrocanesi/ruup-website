import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckSquare } from "lucide-react";

export default function TasksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Gestão de Tarefas</h1>
        <p className="text-muted-foreground">
          Organização e acompanhamento de tarefas da equipe
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5" />
            Lista de Tarefas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <CheckSquare className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Em Desenvolvimento</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              O módulo de tarefas está sendo desenvolvido e incluirá criação de tarefas, 
              atribuição para membros da equipe e acompanhamento de progresso.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}