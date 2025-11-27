import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useValidationSurveyStats } from "@/hooks/useValidationSurveyStats";
import { useValidationSurveyResponses } from "@/hooks/useValidationSurveyResponses";
import { ValidationCharts } from "@/components/survey/ValidationCharts";
import { TextResponsesCard } from "@/components/survey/TextResponsesCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Copy, ExternalLink, Download, TrendingUp, Users, ThumbsUp, Trash2, Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

export default function SurveysValidationPage() {
  const { data: stats, isLoading: statsLoading } = useValidationSurveyStats();
  const { data: responses, isLoading: responsesLoading } = useValidationSurveyResponses();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isFullTableOpen, setIsFullTableOpen] = useState(false);

  const surveyUrl = `${window.location.origin}/pesquisa/validacao`;

  const copyUrl = () => {
    navigator.clipboard.writeText(surveyUrl);
    toast({
      title: "URL copiada!",
      description: "O link da pesquisa foi copiado para a área de transferência.",
    });
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await (supabase as any)
        .from("validation_survey_responses")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Resposta excluída",
        description: "O registro foi removido com sucesso.",
      });

      queryClient.invalidateQueries({ queryKey: ["validation-survey-responses"] });
      queryClient.invalidateQueries({ queryKey: ["validation-survey-stats"] });
    } catch (error: any) {
      toast({
        title: "Erro ao excluir",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const exportToCSV = () => {
    if (!responses || responses.length === 0) {
      toast({
        title: "Sem dados para exportar",
        description: "Não há respostas disponíveis no momento.",
        variant: "destructive",
      });
      return;
    }

    const headers = Object.keys(responses[0]).join(",");
    const rows = responses.map((response) => 
      Object.values(response).map((value) => 
        typeof value === "string" ? `"${value.replace(/"/g, '""')}"` : value
      ).join(",")
    );
    const csv = [headers, ...rows].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pesquisa-validacao-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Exportação concluída",
      description: "Os dados foram exportados para CSV com sucesso.",
    });
  };

  if (statsLoading || responsesLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Carregando dados...</p>
        </div>
      </div>
    );
  }

  const totalResponses = stats?.total_responses || 0;
  const avgImpact = stats?.avg_organization_impact || 0;
  const relevanceRate = totalResponses > 0 
    ? Math.round(((stats?.very_relevant || 0) + (stats?.relevant || 0)) / totalResponses * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Pesquisa de Validação</h1>
        <p className="text-muted-foreground">Acompanhe e analise as respostas coletadas</p>
      </div>

      {/* URL Section */}
      <Card>
        <CardHeader>
          <CardTitle>Link da Pesquisa</CardTitle>
          <CardDescription>Compartilhe este link com clientes em potencial</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <div className="flex-1 px-4 py-2 bg-muted rounded-md font-mono text-sm break-all">
              {surveyUrl}
            </div>
            <Button variant="outline" size="icon" onClick={copyUrl}>
              <Copy className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" asChild>
              <a href={surveyUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Respostas</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalResponses}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Impacto Médio</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgImpact}/10</div>
            <p className="text-xs text-muted-foreground">Falta de organização</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Muito Relevantes</CardTitle>
            <ThumbsUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{relevanceRate}%</div>
            <p className="text-xs text-muted-foreground">Acham o serviço relevante</p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Buscaram Solução Externa</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalResponses > 0 
                ? Math.round((stats?.sought_external_solution || 0) / totalResponses * 100)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              {stats?.sought_external_solution || 0} de {totalResponses} respondentes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tem Colaborador Interno</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalResponses > 0 
                ? Math.round((stats?.has_internal_collaborator || 0) / totalResponses * 100)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              {stats?.has_internal_collaborator || 0} de {totalResponses} respondentes
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Cards de Perfil - Logo abaixo dos Big Numbers */}
      {stats && <ValidationCharts stats={stats} section="profile" responses={responses} />}

      {/* Charts de Analytics */}
      {stats && <ValidationCharts stats={stats} section="analytics" responses={responses} />}

      {/* Text Responses Section */}
      {responses && responses.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Respostas Abertas</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <TextResponsesCard 
              title="Tipos de Dados Acessados" 
              responses={responses?.map((r: any) => r.data_types_accessed) || []} 
            />
            <TextResponsesCard 
              title="Obstáculos na Leitura de Dados" 
              responses={responses?.map((r: any) => r.data_reading_obstacles) || []} 
            />
            <TextResponsesCard 
              title="Obstáculos para Resolução" 
              responses={responses?.map((r: any) => r.resolution_obstacles) || []} 
            />
            <TextResponsesCard 
              title="Soluções Buscadas" 
              responses={responses?.map((r: any) => r.external_solution_description).filter(Boolean) || []} 
            />
          </div>
        </div>
      )}

      {/* Insights Card */}
      <Card>
        <CardHeader>
          <CardTitle>💡 Insights Principais</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            {totalResponses > 0 && (
              <>
                {(stats?.daily_users || 0) + (stats?.weekly_users || 0) >= totalResponses * 0.7 && (
                  <p className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">✓</span>
                    <span>{Math.round(((stats?.daily_users || 0) + (stats?.weekly_users || 0)) / totalResponses * 100)}% dos respondentes usam dados pelo menos semanalmente, indicando alta necessidade</span>
                  </p>
                )}
                {(stats?.partial_clarity || 0) >= totalResponses * 0.5 && (
                  <p className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">✓</span>
                    <span>{Math.round((stats?.partial_clarity || 0) / totalResponses * 100)}% têm apenas clareza parcial sobre o negócio, mostrando clara dor a ser resolvida</span>
                  </p>
                )}
                {relevanceRate >= 80 && (
                  <p className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">✓</span>
                    <span>{relevanceRate}% consideram o serviço relevante/muito relevante, validando o product-market fit</span>
                  </p>
                )}
                {(stats?.continuous_preference || 0) > (stats?.pontual_preference || 0) && (
                  <p className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">✓</span>
                    <span>{Math.round((stats?.continuous_preference || 0) / totalResponses * 100)}% preferem modelo contínuo, alinhado com receita recorrente (MRR)</span>
                  </p>
                )}
                {(stats?.very_dispersed || 0) >= totalResponses * 0.3 && (
                  <p className="flex items-start gap-2">
                    <span className="text-yellow-500 font-bold">⚠️</span>
                    <span>{Math.round((stats?.very_dispersed || 0) / totalResponses * 100)}% dos dados estão muito dispersos, oportunidade de quick wins em organização inicial</span>
                  </p>
                )}
                {((stats?.budget_5k_10k || 0) + (stats?.budget_10k_15k || 0) + (stats?.budget_15k_20k || 0)) >= totalResponses * 0.4 && (
                  <p className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">💰</span>
                    <span>{Math.round(((stats?.budget_5k_10k || 0) + (stats?.budget_10k_15k || 0) + (stats?.budget_15k_20k || 0)) / totalResponses * 100)}% do mercado está na faixa R$ 5k-20k, sweet spot para nosso posicionamento</span>
                  </p>
                )}
              </>
            )}
            {totalResponses === 0 && (
              <p className="text-muted-foreground">Nenhuma resposta ainda. Compartilhe o link da pesquisa para começar a coletar dados.</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Responses Table - Resumida */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Respostas Individuais</CardTitle>
            <CardDescription>{responses?.length || 0} respostas coletadas</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => setIsFullTableOpen(true)} 
              disabled={!responses || responses.length === 0}
            >
              <Maximize2 className="h-4 w-4 mr-2" />
              Ver Tabela Completa
            </Button>
            <Button variant="outline" onClick={exportToCSV} disabled={!responses || responses.length === 0}>
              <Download className="h-4 w-4 mr-2" />
              Exportar CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {responses && responses.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Data</TableHead>
                    <TableHead>Nome</TableHead>
                    <TableHead>Empresa</TableHead>
                    <TableHead>Função</TableHead>
                    <TableHead className="text-center">Impacto</TableHead>
                    <TableHead>Relevância</TableHead>
                    <TableHead className="text-center">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {responses.map((response: any) => (
                    <TableRow key={response.id}>
                      <TableCell className="whitespace-nowrap">
                        {format(new Date(response.created_at), "dd/MM/yyyy", { locale: ptBR })}
                      </TableCell>
                      <TableCell>{response.name || "-"}</TableCell>
                      <TableCell>{response.company || "-"}</TableCell>
                      <TableCell>{response.role === "Outro" ? response.role_other : response.role || "-"}</TableCell>
                      <TableCell className="text-center font-semibold">{response.lack_organization_impact}/10</TableCell>
                      <TableCell>{response.service_relevance || "-"}</TableCell>
                      <TableCell className="text-center">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza que deseja excluir a resposta de <strong>{response.name || "Anônimo"}</strong>? 
                                Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDelete(response.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>Nenhuma resposta coletada ainda.</p>
              <p className="text-sm mt-2">Compartilhe o link da pesquisa para começar a receber respostas.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog Modal com Tabela Completa */}
      <Dialog open={isFullTableOpen} onOpenChange={setIsFullTableOpen}>
        <DialogContent className="max-w-[95vw] max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Tabela Completa de Respostas</DialogTitle>
            <DialogDescription>
              Visualização de todas as {responses?.length || 0} respostas com todos os campos
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-auto max-h-[calc(90vh-120px)]">
            <Table className="min-w-[2800px]">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  {/* Identificação */}
                  <TableHead className="sticky left-0 bg-background z-10 min-w-[140px]">Data</TableHead>
                  <TableHead className="min-w-[150px]">Nome</TableHead>
                  <TableHead className="min-w-[150px]">Empresa</TableHead>
                  <TableHead className="min-w-[120px]">Telefone</TableHead>
                  
                  {/* Perfil */}
                  <TableHead className="min-w-[140px]">Função</TableHead>
                  <TableHead className="min-w-[150px]">Setor</TableHead>
                  <TableHead className="min-w-[120px]">Porte</TableHead>
                  
                  {/* Uso de Dados */}
                  <TableHead className="min-w-[200px]">Tipos de Dados</TableHead>
                  <TableHead className="min-w-[120px]">Frequência</TableHead>
                  <TableHead className="min-w-[120px]">Clareza</TableHead>
                  <TableHead className="min-w-[200px]">Obstáculos Leitura</TableHead>
                  <TableHead className="min-w-[200px]">Ferramentas</TableHead>
                  <TableHead className="min-w-[120px]">Organização</TableHead>
                  
                  {/* Dores */}
                  <TableHead className="min-w-[80px] text-center">Impacto</TableHead>
                  <TableHead className="min-w-[100px] text-center">Buscou Solução</TableHead>
                  <TableHead className="min-w-[200px]">Descrição Solução</TableHead>
                  <TableHead className="min-w-[200px]">Obstáculos Resolução</TableHead>
                  
                  {/* Interesse */}
                  <TableHead className="min-w-[130px]">Relevância</TableHead>
                  <TableHead className="min-w-[140px]">Formato Preferido</TableHead>
                  <TableHead className="min-w-[200px]">Prioridades</TableHead>
                  
                  {/* Comercial */}
                  <TableHead className="min-w-[180px]">Orçamento</TableHead>
                  <TableHead className="min-w-[100px] text-center">Colab. Interno</TableHead>
                  <TableHead className="min-w-[150px]">Função Colaborador</TableHead>
                  
                  {/* Follow-up */}
                  <TableHead className="min-w-[100px] text-center">Pode Indicar</TableHead>
                  <TableHead className="min-w-[200px]">Contatos Indicação</TableHead>
                  <TableHead className="min-w-[100px] text-center">Quer Updates</TableHead>
                  
                  {/* Ações */}
                  <TableHead className="min-w-[80px] text-center">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {responses?.map((response: any) => (
                  <TableRow key={response.id}>
                    {/* Identificação */}
                    <TableCell className="sticky left-0 bg-background z-10 whitespace-nowrap">
                      {format(new Date(response.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </TableCell>
                    <TableCell>{response.name || "-"}</TableCell>
                    <TableCell>{response.company || "-"}</TableCell>
                    <TableCell>{response.contact_phone || "-"}</TableCell>
                    
                    {/* Perfil */}
                    <TableCell>{response.role === "Outro" ? response.role_other : response.role || "-"}</TableCell>
                    <TableCell>{response.sector === "Outro" ? response.sector_other : response.sector || "-"}</TableCell>
                    <TableCell>{response.company_size || "-"}</TableCell>
                    
                    {/* Uso de Dados */}
                    <TableCell className="max-w-[200px] truncate" title={response.data_types_accessed}>
                      {response.data_types_accessed || "-"}
                    </TableCell>
                    <TableCell>{response.data_usage_frequency || "-"}</TableCell>
                    <TableCell>{response.business_clarity || "-"}</TableCell>
                    <TableCell className="max-w-[200px] truncate" title={response.data_reading_obstacles}>
                      {response.data_reading_obstacles || "-"}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate" title={response.tools_used?.join(", ")}>
                      {response.tools_used?.join(", ") || "-"}
                    </TableCell>
                    <TableCell>{response.data_organization_level || "-"}</TableCell>
                    
                    {/* Dores */}
                    <TableCell className="text-center font-semibold">{response.lack_organization_impact}/10</TableCell>
                    <TableCell className="text-center">{response.external_solution_sought ? "Sim" : "Não"}</TableCell>
                    <TableCell className="max-w-[200px] truncate" title={response.external_solution_description || ""}>
                      {response.external_solution_description || "-"}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate" title={response.resolution_obstacles}>
                      {response.resolution_obstacles || "-"}
                    </TableCell>
                    
                    {/* Interesse */}
                    <TableCell>{response.service_relevance || "-"}</TableCell>
                    <TableCell>
                      {response.delivery_format_preference === "Outro" 
                        ? response.delivery_format_other 
                        : response.delivery_format_preference || "-"}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate" title={response.priorities?.join(", ")}>
                      {response.priorities?.join(", ") || "-"}
                    </TableCell>
                    
                    {/* Comercial */}
                    <TableCell>{response.budget_range || "-"}</TableCell>
                    <TableCell className="text-center">{response.internal_collaboration_available ? "Sim" : "Não"}</TableCell>
                    <TableCell>{response.internal_collaborator_role || "-"}</TableCell>
                    
                    {/* Follow-up */}
                    <TableCell className="text-center">{response.can_refer_others ? "Sim" : "Não"}</TableCell>
                    <TableCell className="max-w-[200px] truncate" title={response.referral_contacts || ""}>
                      {response.referral_contacts || "-"}
                    </TableCell>
                    <TableCell className="text-center">{response.stay_informed ? "Sim" : "Não"}</TableCell>
                    
                    {/* Ações */}
                    <TableCell className="text-center">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja excluir a resposta de <strong>{response.name || "Anônimo"}</strong>? 
                              Esta ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDelete(response.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
