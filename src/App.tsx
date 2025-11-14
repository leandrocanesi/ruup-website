import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import { DashboardLayout } from "./components/DashboardLayout";
import { AnalyticsProvider } from "./components/AnalyticsProvider";
import LeadsPage from "./pages/dashboard/LeadsPage";
import MainPage from "./pages/dashboard/MainPage";
import FinancialPage from "./pages/dashboard/FinancialPage";
import NPSPage from "./pages/dashboard/NPSPage";
import UsersPage from "./pages/dashboard/UsersPage";
import TasksPage from "./pages/dashboard/TasksPage";
import ProductFeedback from "./pages/ProductFeedback";
import ValidationSurvey from "./pages/ValidationSurvey";
import SurveysValidationPage from "./pages/dashboard/SurveysValidationPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AnalyticsProvider>
          <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/feedback" element={<ProductFeedback />} />
          <Route path="/pesquisa/validacao" element={<ValidationSurvey />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/dashboard/leads" replace />} />
            <Route path="leads" element={<LeadsPage />} />
            <Route path="main" element={<MainPage />} />
            <Route path="financial" element={<FinancialPage />} />
            <Route path="nps" element={<NPSPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="tasks" element={<TasksPage />} />
            <Route path="surveys/validation" element={<SurveysValidationPage />} />
          </Route>
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
          </Routes>
        </AnalyticsProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
