import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Plus, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface ProjectSplit {
  project_id: string;
  amount: number;
  percentage: number;
}

interface ProjectSplitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  totalAmount: number;
  clientId?: string;
  onSave: (splits: ProjectSplit[]) => void;
}

export function ProjectSplitDialog({
  open,
  onOpenChange,
  totalAmount,
  clientId,
  onSave,
}: ProjectSplitDialogProps) {
  const [splits, setSplits] = useState<ProjectSplit[]>([
    { project_id: "", amount: 0, percentage: 0 },
    { project_id: "", amount: 0, percentage: 0 },
  ]);

  const { data: projects } = useQuery({
    queryKey: ["projects", clientId],
    queryFn: async () => {
      let query = supabase
        .from("projects")
        .select("*, client:clients(name)")
        .order("name");
      
      if (clientId) {
        query = query.eq("client_id", clientId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: open,
  });

  useEffect(() => {
    if (open) {
      setSplits([
        { project_id: "", amount: 0, percentage: 0 },
        { project_id: "", amount: 0, percentage: 0 },
      ]);
    }
  }, [open]);

  const updateSplit = (index: number, field: "project_id" | "amount", value: string | number) => {
    const newSplits = [...splits];
    if (field === "amount") {
      newSplits[index].amount = Number(value);
      newSplits[index].percentage = totalAmount > 0 ? (Number(value) / totalAmount) * 100 : 0;
    } else {
      newSplits[index].project_id = value as string;
    }
    setSplits(newSplits);
  };

  const addSplit = () => {
    setSplits([...splits, { project_id: "", amount: 0, percentage: 0 }]);
  };

  const removeSplit = (index: number) => {
    if (splits.length > 2) {
      setSplits(splits.filter((_, i) => i !== index));
    }
  };

  const totalAllocated = splits.reduce((sum, split) => sum + split.amount, 0);
  const isValid = totalAllocated === totalAmount && 
                  splits.every(s => s.project_id && s.amount > 0) &&
                  new Set(splits.map(s => s.project_id)).size === splits.length;

  const handleSave = () => {
    if (!isValid) {
      toast.error("Verifique os valores e projetos selecionados");
      return;
    }
    onSave(splits);
    onOpenChange(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Dividir entre Projetos</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-3 bg-muted rounded-lg">
            <Label className="text-sm font-medium">Valor Total</Label>
            <p className="text-2xl font-bold">{formatCurrency(totalAmount)}</p>
          </div>

          <div className="space-y-3">
            {splits.map((split, index) => (
              <div key={index} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Projeto {index + 1}</Label>
                  {splits.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeSplit(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="space-y-2">
                  <Select
                    value={split.project_id}
                    onValueChange={(value) => updateSplit(index, "project_id", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um projeto" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects?.map((project) => (
                        <SelectItem 
                          key={project.id} 
                          value={project.id}
                          disabled={splits.some(s => s.project_id === project.id && s !== split)}
                        >
                          {project.name}{!clientId && project.client?.name ? ` (${project.client.name})` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm">
                    Valor ({split.percentage.toFixed(2)}%)
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={split.amount || ""}
                    onChange={(e) => updateSplit(index, "amount", e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={addSplit}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Projeto
          </Button>

          <div className={`p-4 rounded-lg border ${
            isValid ? "bg-green-50 border-green-200" : "bg-yellow-50 border-yellow-200"
          }`}>
            <div className="flex items-start gap-2">
              {isValid ? (
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
              ) : (
                <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium">
                  Total alocado: {formatCurrency(totalAllocated)} / {formatCurrency(totalAmount)}
                </p>
                {isValid ? (
                  <p className="text-xs text-green-700 mt-1">✅ Valores conferem!</p>
                ) : (
                  <p className="text-xs text-yellow-700 mt-1">
                    {totalAllocated !== totalAmount && "⚠️ O total alocado deve ser igual ao valor total"}
                    {splits.some(s => !s.project_id || s.amount <= 0) && " • Preencha todos os campos"}
                    {new Set(splits.map(s => s.project_id)).size !== splits.length && " • Projetos duplicados"}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!isValid}>
            Salvar e Dividir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
