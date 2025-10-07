import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface UserManagement {
  id: string;
  user_id: string;
  email: string;
  status: 'pending_verification' | 'verified' | 'approved' | 'suspended';
  created_at: string;
  last_sign_in_at: string | null;
}

const statusConfig = {
  pending_verification: {
    label: "Cadastro realizado",
    variant: "secondary" as const,
    icon: AlertCircle,
    description: "Aguardando validação de email"
  },
  verified: {
    label: "Email validado",
    variant: "default" as const,
    icon: CheckCircle,
    description: "Aguardando aprovação"
  },
  approved: {
    label: "Acesso aprovado",
    variant: "default" as const,
    icon: CheckCircle,
    description: "Acesso liberado"
  },
  suspended: {
    label: "Acesso interrompido",
    variant: "destructive" as const,
    icon: XCircle,
    description: "Acesso suspenso"
  }
};

export function UsersTable() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery({
    queryKey: ["user-management"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_management")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as UserManagement[];
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ 
      userId, 
      status 
    }: { 
      userId: string; 
      status: 'approved' | 'suspended' 
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      
      const updateData: any = { status };
      
      if (status === 'approved') {
        updateData.approved_by = user?.id;
        updateData.approved_at = new Date().toISOString();
        updateData.suspended_at = null;
        updateData.suspended_by = null;
      } else if (status === 'suspended') {
        updateData.suspended_by = user?.id;
        updateData.suspended_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from("user_management")
        .update(updateData)
        .eq("user_id", userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-management"] });
      toast({
        title: "Status atualizado",
        description: "O status do usuário foi atualizado com sucesso.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao atualizar status",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return <div className="text-center py-8">Carregando usuários...</div>;
  }

  if (!users || users.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Nenhum usuário cadastrado ainda.
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Data de Cadastro</TableHead>
            <TableHead>Último Acesso</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => {
            const config = statusConfig[user.status];
            const StatusIcon = config.icon;

            return (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.email}</TableCell>
                <TableCell>
                  <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
                    <StatusIcon className="h-3 w-3" />
                    {config.label}
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-1">
                    {config.description}
                  </p>
                </TableCell>
                <TableCell>
                  {format(new Date(user.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                </TableCell>
                <TableCell>
                  {user.last_sign_in_at
                    ? format(new Date(user.last_sign_in_at), "dd/MM/yyyy HH:mm", { locale: ptBR })
                    : "Nunca acessou"}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex gap-2 justify-end">
                    {user.status === 'verified' && (
                      <Button
                        size="sm"
                        onClick={() =>
                          updateStatusMutation.mutate({
                            userId: user.user_id,
                            status: 'approved',
                          })
                        }
                        disabled={updateStatusMutation.isPending}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Aprovar Acesso
                      </Button>
                    )}
                    {user.status === 'approved' && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() =>
                          updateStatusMutation.mutate({
                            userId: user.user_id,
                            status: 'suspended',
                          })
                        }
                        disabled={updateStatusMutation.isPending}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Interromper Acesso
                      </Button>
                    )}
                    {user.status === 'suspended' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateStatusMutation.mutate({
                            userId: user.user_id,
                            status: 'approved',
                          })
                        }
                        disabled={updateStatusMutation.isPending}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Reativar Acesso
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
