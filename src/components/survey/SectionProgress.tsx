import { Progress } from "@/components/ui/progress";

interface SectionProgressProps {
  currentSection: number;
  totalSections: number;
}

export const SectionProgress = ({ currentSection, totalSections }: SectionProgressProps) => {
  const progress = (currentSection / totalSections) * 100;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>Seção {currentSection} de {totalSections}</span>
        <span>{Math.round(progress)}%</span>
      </div>
      <Progress value={progress} className="h-2" />
    </div>
  );
};
