/**
 * KPI Calculation Utilities
 * Funções auxiliares para cálculo de indicadores estratégicos
 */

export const calculateCAC = (marketingExpenses: number, newClients: number): number => {
  if (newClients === 0) return 0;
  return marketingExpenses / newClients;
};

export const calculateLTV = (clientRevenue: number, relationshipMonths: number): number => {
  if (relationshipMonths === 0) return 0;
  return clientRevenue / relationshipMonths;
};

export const calculateChurnRate = (inactiveClients: number, totalClients: number): number => {
  if (totalClients === 0) return 0;
  return (inactiveClients / totalClients) * 100;
};

export const calculateOperationalMargin = (revenue: number, expenses: number): number => {
  if (revenue === 0) return 0;
  return ((revenue - expenses) / revenue) * 100;
};

export const calculateQoQGrowth = (currentQuarter: number, previousQuarter: number): number => {
  if (previousQuarter === 0) return 0;
  return ((currentQuarter - previousQuarter) / previousQuarter) * 100;
};

export const formatPercentage = (value: number): string => {
  return `${value.toFixed(1)}%`;
};

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const getQuarterFromDate = (date: Date): 'Q1' | 'Q2' | 'Q3' | 'Q4' => {
  const month = date.getMonth();
  if (month < 3) return 'Q1';
  if (month < 6) return 'Q2';
  if (month < 9) return 'Q3';
  return 'Q4';
};

export const getQuarterDateRange = (
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4',
  year: number
): { start: Date; end: Date } => {
  const quarterMap = {
    Q1: { startMonth: 0, endMonth: 2 },
    Q2: { startMonth: 3, endMonth: 5 },
    Q3: { startMonth: 6, endMonth: 8 },
    Q4: { startMonth: 9, endMonth: 11 },
  };

  const { startMonth, endMonth } = quarterMap[quarter];
  const start = new Date(year, startMonth, 1);
  const end = new Date(year, endMonth + 1, 0); // Last day of the month

  return { start, end };
};

export const getCurrentQuarter = (): 'Q1' | 'Q2' | 'Q3' | 'Q4' => {
  return getQuarterFromDate(new Date());
};

export const getAllQuarters = (): Array<'Q1' | 'Q2' | 'Q3' | 'Q4'> => {
  return ['Q1', 'Q2', 'Q3', 'Q4'];
};
