import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SectionProgress } from "@/components/survey/SectionProgress";
import { ScaleInput } from "@/components/survey/ScaleInput";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

const surveySchema = z.object({
  name: z.string().optional(),
  company: z.string().optional(),
  role: z.string().min(1, "Selecione uma função"),
  role_other: z.string().optional(),
  sector: z.string().min(1, "Selecione um setor"),
  sector_other: z.string().optional(),
  data_types_accessed: z.string().min(10, "Descreva os tipos de dados que você acessa"),
  data_usage_frequency: z.string().min(1, "Selecione uma opção"),
  business_clarity: z.string().min(1, "Selecione uma opção"),
  data_reading_obstacles: z.string().min(10, "Descreva os obstáculos"),
  tools_used: z.array(z.string()).min(1, "Selecione pelo menos uma ferramenta"),
  tools_other: z.string().optional(),
  lack_organization_impact: z.number().min(0).max(10),
  external_solution_sought: z.boolean(),
  external_solution_description: z.string().optional(),
  resolution_obstacles: z.string().min(10, "Descreva os obstáculos"),
  service_relevance: z.string().min(1, "Selecione uma opção"),
  delivery_format_preference: z.string().min(1, "Selecione uma opção"),
  delivery_format_other: z.string().optional(),
  priorities: z.array(z.string()).min(1, "Selecione pelo menos uma prioridade"),
  priorities_other: z.string().optional(),
  data_organization_level: z.string().min(1, "Selecione uma opção"),
  internal_collaboration_available: z.boolean(),
  internal_collaborator_role: z.string().optional(),
  budget_range: z.string().min(1, "Selecione uma faixa de orçamento"),
  can_refer_others: z.boolean(),
  referral_contacts: z.string().optional(),
  stay_informed: z.boolean(),
  contact_phone: z.string().optional(),
});

type SurveyFormData = z.infer<typeof surveySchema>;

const ROLE_OPTIONS = ["Proprietário/Sócio", "Diretor(a)", "Gerente", "Coordenador(a)", "Analista", "Assistente", "Outro"];
const SECTOR_OPTIONS = ["Tecnologia", "Serviços", "Indústria", "Comércio", "Saúde", "Educação", "Financeiro", "Agronegócio", "Outro"];
const TOOLS_OPTIONS = ["Excel", "Google Sheets", "ERP (SAP, TOTVS, etc.)", "CRM (Salesforce, HubSpot, etc.)", "Power BI", "Tableau", "Metabase", "Outro"];
const PRIORITY_OPTIONS = ["Ter relatórios prontos", "Automatizar processos de dados", "Acompanhamento estratégico e análise dos dados", "Desenvolvimento de soluções digitais", "Outro"];

export default function ValidationSurvey() {
  const [currentSection, setCurrentSection] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<SurveyFormData>({
    resolver: zodResolver(surveySchema),
    defaultValues: {
      lack_organization_impact: 5,
      external_solution_sought: false,
      internal_collaboration_available: false,
      can_refer_others: false,
      stay_informed: false,
      tools_used: [],
      priorities: [],
    },
  });

  const { register, handleSubmit, watch, setValue, formState: { errors } } = form;

  const onSubmit = async (data: SurveyFormData) => {
    setIsSubmitting(true);
    try {
      const { error } = await (supabase as any)
        .from("validation_survey_responses")
        .insert([data]);

      if (error) throw error;

      setIsSubmitted(true);
      toast({
        title: "Pesquisa enviada com sucesso!",
        description: "Obrigado por compartilhar suas informações conosco.",
      });
    } catch (error) {
      console.error("Error submitting survey:", error);
      toast({
        title: "Erro ao enviar pesquisa",
        description: "Por favor, tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextSection = () => {
    if (currentSection < 7) setCurrentSection(currentSection + 1);
  };

  const prevSection = () => {
    if (currentSection > 1) setCurrentSection(currentSection - 1);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <CardTitle className="text-2xl">Pesquisa Enviada!</CardTitle>
            <CardDescription>
              Obrigado por participar da nossa pesquisa de validação. Suas respostas são muito importantes para nós.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">Pesquisa de Validação</h1>
          <p className="text-muted-foreground">Ajude-nos a entender melhor suas necessidades com dados</p>
        </div>

        <SectionProgress currentSection={currentSection} totalSections={7} />

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
          {/* Seção 1: Informações iniciais */}
          {currentSection === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Seção 1 – Informações Iniciais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Nome (opcional)</Label>
                  <Input id="name" {...register("name")} placeholder="Seu nome" />
                </div>

                <div>
                  <Label htmlFor="company">Empresa (opcional)</Label>
                  <Input id="company" {...register("company")} placeholder="Nome da empresa" />
                </div>

                <div>
                  <Label>Função *</Label>
                  <RadioGroup onValueChange={(value) => setValue("role", value)} value={watch("role")}>
                    {ROLE_OPTIONS.map((option) => (
                      <div key={option} className="flex items-center space-x-2">
                        <RadioGroupItem value={option} id={`role-${option}`} />
                        <Label htmlFor={`role-${option}`} className="font-normal">{option}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                  {watch("role") === "Outro" && (
                    <Input {...register("role_other")} placeholder="Especifique sua função" className="mt-2" />
                  )}
                  {errors.role && <p className="text-sm text-destructive mt-1">{errors.role.message}</p>}
                </div>

                <div>
                  <Label>Setor de atuação *</Label>
                  <RadioGroup onValueChange={(value) => setValue("sector", value)} value={watch("sector")}>
                    {SECTOR_OPTIONS.map((option) => (
                      <div key={option} className="flex items-center space-x-2">
                        <RadioGroupItem value={option} id={`sector-${option}`} />
                        <Label htmlFor={`sector-${option}`} className="font-normal">{option}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                  {watch("sector") === "Outro" && (
                    <Input {...register("sector_other")} placeholder="Especifique o setor" className="mt-2" />
                  )}
                  {errors.sector && <p className="text-sm text-destructive mt-1">{errors.sector.message}</p>}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Seção 2: Diagnóstico do problema */}
          {currentSection === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Seção 2 – Diagnóstico do Problema</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="data_types_accessed">Que tipo de dados você mais acessa na empresa? *</Label>
                  <Textarea id="data_types_accessed" {...register("data_types_accessed")} placeholder="Descreva os tipos de dados..." rows={3} />
                  {errors.data_types_accessed && <p className="text-sm text-destructive mt-1">{errors.data_types_accessed.message}</p>}
                </div>

                <div>
                  <Label>Com que frequência você usa dados para tomar decisões? *</Label>
                  <RadioGroup onValueChange={(value) => setValue("data_usage_frequency", value)} value={watch("data_usage_frequency")}>
                    {["Diariamente", "Semanalmente", "Mensalmente", "Raramente"].map((option) => (
                      <div key={option} className="flex items-center space-x-2">
                        <RadioGroupItem value={option} id={`freq-${option}`} />
                        <Label htmlFor={`freq-${option}`} className="font-normal">{option}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                  {errors.data_usage_frequency && <p className="text-sm text-destructive mt-1">{errors.data_usage_frequency.message}</p>}
                </div>

                <div>
                  <Label>Você sente que consegue ter clareza sobre o que está funcionando ou não no seu negócio? *</Label>
                  <RadioGroup onValueChange={(value) => setValue("business_clarity", value)} value={watch("business_clarity")}>
                    {["Sim", "Parcialmente", "Não"].map((option) => (
                      <div key={option} className="flex items-center space-x-2">
                        <RadioGroupItem value={option} id={`clarity-${option}`} />
                        <Label htmlFor={`clarity-${option}`} className="font-normal">{option}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                  {errors.business_clarity && <p className="text-sm text-destructive mt-1">{errors.business_clarity.message}</p>}
                </div>

                <div>
                  <Label htmlFor="data_reading_obstacles">O que mais atrapalha sua leitura de dados no dia a dia? *</Label>
                  <Textarea id="data_reading_obstacles" {...register("data_reading_obstacles")} placeholder="Descreva os principais obstáculos..." rows={3} />
                  {errors.data_reading_obstacles && <p className="text-sm text-destructive mt-1">{errors.data_reading_obstacles.message}</p>}
                </div>

                <div>
                  <Label>Quais ferramentas você usa hoje? *</Label>
                  <div className="space-y-2">
                    {TOOLS_OPTIONS.map((tool) => (
                      <div key={tool} className="flex items-center space-x-2">
                        <Checkbox
                          id={`tool-${tool}`}
                          checked={watch("tools_used")?.includes(tool)}
                          onCheckedChange={(checked) => {
                            const current = watch("tools_used") || [];
                            if (checked) {
                              setValue("tools_used", [...current, tool]);
                            } else {
                              setValue("tools_used", current.filter((t) => t !== tool));
                            }
                          }}
                        />
                        <Label htmlFor={`tool-${tool}`} className="font-normal">{tool}</Label>
                      </div>
                    ))}
                  </div>
                  {watch("tools_used")?.includes("Outro") && (
                    <Input {...register("tools_other")} placeholder="Especifique outras ferramentas" className="mt-2" />
                  )}
                  {errors.tools_used && <p className="text-sm text-destructive mt-1">{errors.tools_used.message}</p>}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Seção 3: Validação da dor & urgência */}
          {currentSection === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>Seção 3 – Validação da Dor & Urgência</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Em uma escala de 0 a 10, o quanto a falta de organização dos dados impacta seus resultados? *</Label>
                  <ScaleInput
                    value={watch("lack_organization_impact")}
                    onChange={(value) => setValue("lack_organization_impact", value)}
                    error={errors.lack_organization_impact?.message}
                  />
                </div>

                <div>
                  <Label>Você já buscou alguma solução ou ajuda externa para isso? *</Label>
                  <RadioGroup
                    onValueChange={(value) => setValue("external_solution_sought", value === "Sim")}
                    value={watch("external_solution_sought") ? "Sim" : "Não"}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Sim" id="solution-sim" />
                      <Label htmlFor="solution-sim" className="font-normal">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Não" id="solution-nao" />
                      <Label htmlFor="solution-nao" className="font-normal">Não</Label>
                    </div>
                  </RadioGroup>
                  {watch("external_solution_sought") && (
                    <Textarea {...register("external_solution_description")} placeholder="Qual solução?" className="mt-2" rows={2} />
                  )}
                </div>

                <div>
                  <Label htmlFor="resolution_obstacles">Quais obstáculos você enxerga para resolver essa questão hoje? *</Label>
                  <Textarea id="resolution_obstacles" {...register("resolution_obstacles")} placeholder="Tempo, equipe, custo, outro..." rows={3} />
                  {errors.resolution_obstacles && <p className="text-sm text-destructive mt-1">{errors.resolution_obstacles.message}</p>}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Seção 4: Teste da solução */}
          {currentSection === 4 && (
            <Card>
              <CardHeader>
                <CardTitle>Seção 4 – Teste da Solução</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Nós estamos considerando um serviço que ajuda empresas a transformar dados brutos em insights práticos (dashboards + automações + suporte). Isso soa relevante para você? *</Label>
                  <RadioGroup onValueChange={(value) => setValue("service_relevance", value)} value={watch("service_relevance")}>
                    {["Muito relevante", "Relevante", "Pouco relevante", "Não relevante"].map((option) => (
                      <div key={option} className="flex items-center space-x-2">
                        <RadioGroupItem value={option} id={`relevance-${option}`} />
                        <Label htmlFor={`relevance-${option}`} className="font-normal">{option}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                  {errors.service_relevance && <p className="text-sm text-destructive mt-1">{errors.service_relevance.message}</p>}
                </div>

                <div>
                  <Label>Que formato de entrega você prefere? *</Label>
                  <RadioGroup onValueChange={(value) => setValue("delivery_format_preference", value)} value={watch("delivery_format_preference")}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Projeto pontual" id="format-pontual" />
                      <Label htmlFor="format-pontual" className="font-normal">Projeto pontual (ex: 1 dashboard ou 1 automação)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Serviço contínuo" id="format-continuo" />
                      <Label htmlFor="format-continuo" className="font-normal">Serviço contínuo (ex: pagamento mensal e contínuo)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Outro" id="format-outro" />
                      <Label htmlFor="format-outro" className="font-normal">Outro</Label>
                    </div>
                  </RadioGroup>
                  {watch("delivery_format_preference") === "Outro" && (
                    <Input {...register("delivery_format_other")} placeholder="Especifique o formato" className="mt-2" />
                  )}
                  {errors.delivery_format_preference && <p className="text-sm text-destructive mt-1">{errors.delivery_format_preference.message}</p>}
                </div>

                <div>
                  <Label>Qual desses você considera prioridade? (Marque todas que se aplicam) *</Label>
                  <div className="space-y-2">
                    {PRIORITY_OPTIONS.map((priority) => (
                      <div key={priority} className="flex items-center space-x-2">
                        <Checkbox
                          id={`priority-${priority}`}
                          checked={watch("priorities")?.includes(priority)}
                          onCheckedChange={(checked) => {
                            const current = watch("priorities") || [];
                            if (checked) {
                              setValue("priorities", [...current, priority]);
                            } else {
                              setValue("priorities", current.filter((p) => p !== priority));
                            }
                          }}
                        />
                        <Label htmlFor={`priority-${priority}`} className="font-normal">{priority}</Label>
                      </div>
                    ))}
                  </div>
                  {watch("priorities")?.includes("Outro") && (
                    <Input {...register("priorities_other")} placeholder="Especifique outras prioridades" className="mt-2" />
                  )}
                  {errors.priorities && <p className="text-sm text-destructive mt-1">{errors.priorities.message}</p>}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Seção 5: Maturidade & prontidão */}
          {currentSection === 5 && (
            <Card>
              <CardHeader>
                <CardTitle>Seção 5 – Maturidade & Prontidão</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Os dados da empresa estão hoje mais organizados ou dispersos em várias planilhas/sistemas? *</Label>
                  <RadioGroup onValueChange={(value) => setValue("data_organization_level", value)} value={watch("data_organization_level")}>
                    {["Muito organizados", "Parcialmente organizados", "Muito dispersos"].map((option) => (
                      <div key={option} className="flex items-center space-x-2">
                        <RadioGroupItem value={option} id={`org-${option}`} />
                        <Label htmlFor={`org-${option}`} className="font-normal">{option}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                  {errors.data_organization_level && <p className="text-sm text-destructive mt-1">{errors.data_organization_level.message}</p>}
                </div>

                <div>
                  <Label>Você teria alguém da equipe que poderia colaborar com esse tipo de iniciativa internamente? *</Label>
                  <RadioGroup
                    onValueChange={(value) => setValue("internal_collaboration_available", value === "Sim")}
                    value={watch("internal_collaboration_available") ? "Sim" : "Não"}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Sim" id="collab-sim" />
                      <Label htmlFor="collab-sim" className="font-normal">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Não" id="collab-nao" />
                      <Label htmlFor="collab-nao" className="font-normal">Não</Label>
                    </div>
                  </RadioGroup>
                  {watch("internal_collaboration_available") && (
                    <Input {...register("internal_collaborator_role")} placeholder="Qual função/papel?" className="mt-2" />
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Seção 6: Disposição de compra */}
          {currentSection === 6 && (
            <Card>
              <CardHeader>
                <CardTitle>Seção 6 – Disposição de Compra</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Um pacote de serviço como este faria sentido no seu orçamento mensal? Em que faixa você consideraria justo? *</Label>
                  <RadioGroup onValueChange={(value) => setValue("budget_range", value)} value={watch("budget_range")}>
                    {["até R$ 1000", "R$ 1.000-5.000", "R$ 5.000-10.000", "R$10.000-15.000", "R$15.000-20.000", "mais de R$ 20.000"].map((option) => (
                      <div key={option} className="flex items-center space-x-2">
                        <RadioGroupItem value={option} id={`budget-${option}`} />
                        <Label htmlFor={`budget-${option}`} className="font-normal">{option}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                  {errors.budget_range && <p className="text-sm text-destructive mt-1">{errors.budget_range.message}</p>}
                </div>

                <div>
                  <Label>Você conhece empresas ou colegas que também enfrentam esse tipo de problema com dados? *</Label>
                  <RadioGroup
                    onValueChange={(value) => setValue("can_refer_others", value === "Sim")}
                    value={watch("can_refer_others") ? "Sim" : "Não"}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Sim" id="refer-sim" />
                      <Label htmlFor="refer-sim" className="font-normal">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Não" id="refer-nao" />
                      <Label htmlFor="refer-nao" className="font-normal">Não</Label>
                    </div>
                  </RadioGroup>
                  {watch("can_refer_others") && (
                    <Textarea {...register("referral_contacts")} placeholder="Poderia indicar?" className="mt-2" rows={2} />
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Seção 7: Encerramento */}
          {currentSection === 7 && (
            <Card>
              <CardHeader>
                <CardTitle>Seção 7 – Encerramento</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Podemos te manter informado sobre novas soluções? *</Label>
                  <RadioGroup
                    onValueChange={(value) => setValue("stay_informed", value === "Sim")}
                    value={watch("stay_informed") ? "Sim" : "Não"}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Sim" id="inform-sim" />
                      <Label htmlFor="inform-sim" className="font-normal">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Não" id="inform-nao" />
                      <Label htmlFor="inform-nao" className="font-normal">Não</Label>
                    </div>
                  </RadioGroup>
                  {watch("stay_informed") && (
                    <Input {...register("contact_phone")} placeholder="Telefone:" className="mt-2" />
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={prevSection}
              disabled={currentSection === 1}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Anterior
            </Button>

            {currentSection < 7 ? (
              <Button type="button" onClick={nextSection}>
                Próxima
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Enviando..." : "Enviar Pesquisa"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
