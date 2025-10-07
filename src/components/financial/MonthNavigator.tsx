import { format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ptBR } from "@/lib/date-locale";

interface MonthNavigatorProps {
  selectedMonth: Date;
  onMonthChange: (date: Date) => void;
}

export function MonthNavigator({ selectedMonth, onMonthChange }: MonthNavigatorProps) {
  const currentMonth = new Date();
  const isCurrentMonth = 
    selectedMonth.getMonth() === currentMonth.getMonth() &&
    selectedMonth.getFullYear() === currentMonth.getFullYear();

  const goToPreviousMonth = () => {
    const prev = new Date(selectedMonth);
    prev.setMonth(prev.getMonth() - 1);
    onMonthChange(prev);
  };

  const goToNextMonth = () => {
    const next = new Date(selectedMonth);
    next.setMonth(next.getMonth() + 1);
    onMonthChange(next);
  };

  const goToCurrentMonth = () => {
    onMonthChange(new Date());
  };

  return (
    <div className="flex items-center justify-between gap-4 p-4 bg-muted/50 rounded-lg">
      <Button variant="outline" size="icon" onClick={goToPreviousMonth}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold capitalize">
          {format(selectedMonth, "MMMM 'de' yyyy", { locale: ptBR })}
        </h2>
        {!isCurrentMonth && (
          <Button variant="ghost" size="sm" onClick={goToCurrentMonth}>
            Mês Atual
          </Button>
        )}
      </div>
      
      <Button variant="outline" size="icon" onClick={goToNextMonth}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
