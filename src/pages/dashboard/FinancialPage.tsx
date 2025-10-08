import { useState } from "react";
import { DateRange } from "react-day-picker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FinancialSummaryCards } from "@/components/financial/FinancialSummaryCards";
import { ExpensesTable } from "@/components/financial/ExpensesTable";
import { RevenuesTable } from "@/components/financial/RevenuesTable";
import { MonthlyTabsNavigator } from "@/components/financial/MonthlyTabsNavigator";
import { ProjectFinancialAnalysis } from "@/components/financial/ProjectFinancialAnalysis";

export default function FinancialPage() {
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [filterType, setFilterType] = useState<'month' | 'year' | 'future'>('year');
  const [customDateRange, setCustomDateRange] = useState<DateRange | undefined>();

  const handleViewTypeChange = (type: 'month' | 'year' | 'future', range?: DateRange) => {
    setFilterType(type);
    if (range) {
      setCustomDateRange(range);
    }
  };

  const handleCustomRangeSelect = (range: DateRange) => {
    setCustomDateRange(range);
    setFilterType('month');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Financeiro</h1>
        <p className="text-muted-foreground">
          Controle financeiro e relatórios de receita e despesas
        </p>
      </div>

      <FinancialSummaryCards 
        selectedMonth={selectedMonth}
        filterType={filterType}
        customDateRange={customDateRange}
      />

      <MonthlyTabsNavigator 
        selectedMonth={selectedMonth} 
        onMonthChange={(date) => {
          setSelectedMonth(date);
          setFilterType('month');
        }}
        onViewTypeChange={handleViewTypeChange}
        onCustomRangeSelect={handleCustomRangeSelect}
      />

      <Tabs defaultValue="revenues" className="w-full">
        <TabsList className="grid w-full max-w-2xl grid-cols-3">
          <TabsTrigger value="revenues">Receitas</TabsTrigger>
          <TabsTrigger value="expenses">Despesas</TabsTrigger>
          <TabsTrigger value="projects">Por Projeto</TabsTrigger>
        </TabsList>
        
        <TabsContent value="revenues" className="mt-6">
          <RevenuesTable 
            selectedMonth={selectedMonth}
            filterType={filterType}
            customDateRange={customDateRange}
          />
        </TabsContent>
        
        <TabsContent value="expenses" className="mt-6">
          <ExpensesTable 
            selectedMonth={selectedMonth}
            filterType={filterType}
            customDateRange={customDateRange}
          />
        </TabsContent>
        
        <TabsContent value="projects" className="mt-6">
          <ProjectFinancialAnalysis 
            selectedMonth={selectedMonth}
            filterType={filterType}
            customDateRange={customDateRange}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}