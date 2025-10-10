import { useState } from "react";
import { format, startOfYear, endOfYear, startOfMonth, endOfMonth } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Calendar } from "@/components/ui/calendar";
import { ptBR } from "@/lib/date-locale";
import { cn } from "@/lib/utils";

type ViewType = 'month' | 'year' | 'future';

interface MonthlyTabsNavigatorProps {
  selectedMonth: Date;
  onMonthChange: (date: Date) => void;
  onViewTypeChange?: (type: ViewType, range?: DateRange) => void;
  onCustomRangeSelect?: (range: DateRange) => void;
}

export function MonthlyTabsNavigator({ 
  selectedMonth, 
  onMonthChange,
  onViewTypeChange,
  onCustomRangeSelect 
}: MonthlyTabsNavigatorProps) {
  const [customRange, setCustomRange] = useState<DateRange | undefined>();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [activeView, setActiveView] = useState<ViewType>('month');

  // Gerar tabs de meses: últimos 5 meses + atual + próximos 2 meses
  const generateMonthTabs = () => {
    const months = [];
    const today = new Date();
    
    // Últimos 5 meses
    for (let i = 5; i >= 1; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      months.push({
        date,
        label: format(date, "MMM", { locale: ptBR }).toUpperCase().slice(0, 3),
        fullDate: date,
      });
    }
    
    // Mês atual
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    months.push({
      date: currentMonth,
      label: format(currentMonth, "MMM", { locale: ptBR }).toUpperCase().slice(0, 3),
      fullDate: currentMonth,
    });
    
    // Próximos 2 meses
    for (let i = 1; i <= 2; i++) {
      const date = new Date(today.getFullYear(), today.getMonth() + i, 1);
      months.push({
        date,
        label: format(date, "MMM", { locale: ptBR }).toUpperCase().slice(0, 3),
        fullDate: date,
      });
    }
    
    return months;
  };

  const months = generateMonthTabs();

  const specialTabs = [
    { 
      label: "2025", 
      type: 'year' as ViewType,
      getValue: () => ({
        from: startOfYear(new Date()),
        to: endOfYear(new Date())
      })
    },
    { 
      label: "FUTUROS", 
      type: 'future' as ViewType,
      getValue: () => ({
        from: new Date(),
        to: new Date(2099, 11, 31)
      })
    }
  ];

  const quickPeriods = [
    { 
      label: "Ano corrente", 
      getValue: () => ({ 
        from: startOfYear(new Date()), 
        to: endOfYear(new Date()) 
      })
    },
    { 
      label: "Q1", 
      getValue: () => ({ 
        from: new Date(new Date().getFullYear(), 0, 1), 
        to: new Date(new Date().getFullYear(), 2, 31) 
      })
    },
    { 
      label: "Q2", 
      getValue: () => ({ 
        from: new Date(new Date().getFullYear(), 3, 1), 
        to: new Date(new Date().getFullYear(), 5, 30) 
      })
    },
    { 
      label: "Q3", 
      getValue: () => ({ 
        from: new Date(new Date().getFullYear(), 6, 1), 
        to: new Date(new Date().getFullYear(), 8, 30) 
      })
    },
    { 
      label: "Q4", 
      getValue: () => ({ 
        from: new Date(new Date().getFullYear(), 9, 1), 
        to: new Date(new Date().getFullYear(), 11, 31) 
      })
    },
    { 
      label: "Todo o período", 
      getValue: () => ({ 
        from: new Date(2020, 0, 1),
        to: new Date() 
      })
    },
  ];

  const handleQuickPeriodClick = (period: typeof quickPeriods[0]) => {
    const range = period.getValue();
    setCustomRange(range);
    onCustomRangeSelect?.(range);
    setIsPopoverOpen(false);
  };

  return (
    <div className="flex items-center gap-2 border-b">
      {/* Tabs dos últimos 6 meses */}
      <div className="flex-1 flex gap-1">
        {months.map((month) => {
          const isActive = 
            activeView === 'month' &&
            month.date.getMonth() === selectedMonth.getMonth() &&
            month.date.getFullYear() === selectedMonth.getFullYear();
          
          return (
            <button
              key={month.label}
              onClick={() => {
                setActiveView('month');
                onMonthChange(month.date);
              }}
              className={cn(
                "px-4 py-2 text-sm font-medium transition-colors",
                "hover:bg-muted/50 rounded-t-md",
                isActive 
                  ? "bg-background border-b-2 border-primary text-foreground" 
                  : "text-muted-foreground"
              )}
            >
              {month.label}
            </button>
          );
        })}

        {/* Separador visual */}
        <div className="w-px h-8 bg-border mx-2" />

        {/* Tabs especiais: 2025 e FUTUROS */}
        {specialTabs.map((tab) => {
          const isActive = activeView === tab.type;
          
          return (
            <button
              key={tab.label}
              onClick={() => {
                setActiveView(tab.type);
                const range = tab.getValue();
                onViewTypeChange?.(tab.type, range);
              }}
              className={cn(
                "px-4 py-2 text-sm font-medium transition-colors",
                "hover:bg-muted/50 rounded-t-md",
                isActive 
                  ? "bg-background border-b-2 border-primary text-foreground" 
                  : "text-muted-foreground"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Botão Calendário */}
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" className="h-10 w-10">
            <CalendarIcon className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        
        <PopoverContent className="w-auto p-4" align="end">
          {/* Botões de período rápido */}
          <div className="space-y-2 mb-4">
            <p className="text-sm font-medium mb-2">Períodos rápidos</p>
            <div className="grid grid-cols-2 gap-2">
              {quickPeriods.map((period) => (
                <Button
                  key={period.label}
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickPeriodClick(period)}
                >
                  {period.label}
                </Button>
              ))}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Seletor de datas customizado */}
          <div className="space-y-2">
            <p className="text-sm font-medium">Período personalizado</p>
            <Calendar
              mode="range"
              selected={customRange}
              onSelect={(range) => {
                setCustomRange(range);
                if (range?.from && range?.to) {
                  onCustomRangeSelect?.(range);
                  setIsPopoverOpen(false);
                }
              }}
              numberOfMonths={2}
              className="rounded-md border pointer-events-auto"
              locale={ptBR}
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
