import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { ProjectDialog } from "./ProjectDialog";

interface ProjectAssociationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expenseId: string | null;
  currentProjectId?: string | null;
  onSuccess?: () => void;
}

export function ProjectAssociationDialog({
  open,
  onOpenChange,
  expenseId,
  currentProjectId,
  onSuccess,
}: ProjectAssociationDialogProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    currentProjectId || null
  );
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*, client:clients(id, name)")
        .order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: expense } = useQuery({
    queryKey: ["expense", expenseId],
    queryFn: async () => {
      if (!expenseId) return null;
      const { data, error } = await supabase
        .from("expenses")
        .select("*")
        .eq("id", expenseId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!expenseId,
  });

  const updateMutation = useMutation({
    mutationFn: async (projectId: string | null) => {
      if (!expenseId) throw new Error("Expense ID is required");
      const { error } = await supabase
        .from("expenses")
        .update({ project_id: projectId })
        .eq("id", expenseId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses-table"] });
      toast.success(
        selectedProjectId
          ? "Projeto associado com sucesso"
          : "Associação removida com sucesso"
      );
      onSuccess?.();
      onOpenChange(false);
    },
    onError: () => {
      toast.error("Erro ao associar projeto");
    },
  });

  const handleSave = () => {
    updateMutation.mutate(selectedProjectId);
  };

  const handleRemoveAssociation = () => {
    setSelectedProjectId(null);
    updateMutation.mutate(null);
  };

  const handleClose = () => {
    setSelectedProjectId(currentProjectId || null);
    onOpenChange(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Associar Projeto</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {expense && (
              <div className="text-sm text-muted-foreground">
                Despesa: <span className="font-medium text-foreground">{expense.description}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="project">Projeto</Label>
              <div className="flex gap-2">
                <Select
                  value={selectedProjectId || ""}
                  onValueChange={setSelectedProjectId}
                >
                  <SelectTrigger id="project" className="flex-1">
                    <SelectValue placeholder="Selecione um projeto" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects?.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                        {project.client?.name && ` (${project.client.name})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setProjectDialogOpen(true)}
                  title="Criar novo projeto"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            {currentProjectId && (
              <Button
                type="button"
                variant="ghost"
                onClick={handleRemoveAssociation}
                disabled={updateMutation.isPending}
              >
                Remover Associação
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={updateMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                disabled={updateMutation.isPending || !selectedProjectId}
              >
                {updateMutation.isPending ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ProjectDialog
        open={projectDialogOpen}
        onOpenChange={setProjectDialogOpen}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["projects"] });
        }}
      />
    </>
  );
}
