import { useState } from "react";
import { startOfYear, endOfYear } from "date-fns";
import { DateRange } from "react-day-picker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FinancialSummaryCards } from "@/components/financial/FinancialSummaryCards";
import { ExpensesTable } from "@/components/financial/ExpensesTable";
import { RevenuesTable } from "@/components/financial/RevenuesTable";
import { DateRangePicker } from "@/components/financial/DateRangePicker";
import { MonthlyTabsNavigator } from "@/components/financial/MonthlyTabsNavigator";

export default function FinancialPage() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfYear(new Date()),
    to: endOfYear(new Date()),
  });

  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [filterType, setFilterType] = useState<'month' | 'year' | 'future'>('month');
  const [customDateRange, setCustomDateRange] = useState<DateRange | undefined>();

  const handleViewTypeChange = (type: 'month' | 'year' | 'future', range?: DateRange) => {
    setFilterType(type);
    if (range) {
      setCustomDateRange(range);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Financeiro</h1>
          <p className="text-muted-foreground">
            Controle financeiro e relatórios de receita e despesas
          </p>
        </div>
        <DateRangePicker dateRange={dateRange} onDateRangeChange={setDateRange} />
      </div>

      <FinancialSummaryCards dateRange={dateRange} />

      <MonthlyTabsNavigator 
        selectedMonth={selectedMonth} 
        onMonthChange={(date) => {
          setSelectedMonth(date);
          setFilterType('month');
        }}
        onViewTypeChange={handleViewTypeChange}
      />

      <Tabs defaultValue="revenues" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="revenues">Receitas</TabsTrigger>
          <TabsTrigger value="expenses">Despesas</TabsTrigger>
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
      </Tabs>
    </div>
  );
}