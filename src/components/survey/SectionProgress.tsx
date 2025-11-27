import { Progress } from "@/components/ui/progress";
import { CheckCircle2, AlertCircle } from "lucide-react";

interface SectionProgressProps {
  currentSection: number;
  totalSections: number;
  sectionsWithErrors?: number[];
  completedSections?: number[];
}

export const SectionProgress = ({ 
  currentSection, 
  totalSections, 
  sectionsWithErrors = [], 
  completedSections = [] 
}: SectionProgressProps) => {
  const progress = (currentSection / totalSections) * 100;

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>Seção {currentSection} de {totalSections}</span>
        <span>{Math.round(progress)}%</span>
      </div>
      <Progress value={progress} className="h-2" />
      
      {/* Indicadores de seções */}
      <div className="flex gap-2 flex-wrap">
        {Array.from({ length: totalSections }, (_, i) => i + 1).map((section) => {
          const isCurrent = section === currentSection;
          const hasError = sectionsWithErrors.includes(section);
          const isCompleted = completedSections.includes(section);
          
          return (
            <div
              key={section}
              className={`
                flex items-center gap-1 px-2 py-1 rounded text-xs
                ${isCurrent ? 'bg-primary text-primary-foreground font-medium' : ''}
                ${!isCurrent && hasError ? 'bg-destructive/10 text-destructive' : ''}
                ${!isCurrent && isCompleted && !hasError ? 'bg-green-500/10 text-green-600' : ''}
                ${!isCurrent && !hasError && !isCompleted ? 'bg-muted text-muted-foreground' : ''}
              `}
            >
              {hasError && <AlertCircle className="w-3 h-3" />}
              {isCompleted && !hasError && <CheckCircle2 className="w-3 h-3" />}
              <span>{section}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
