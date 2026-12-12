import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import CandidateRegister from "./pages/CandidateRegister";
import CandidateLogin from "./pages/CandidateLogin";
import CandidateHome from "./pages/CandidateHome";
import InterviewLoading from "./pages/InterviewLoading";
import InterviewPage from "./pages/InterviewPage";
import InterviewComplete from "./pages/InterviewComplete";
import AdminRegister from "./pages/AdminRegister";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import CandidateDetail from "./pages/CandidateDetail";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          
          {/* Candidate Routes */}
          <Route path="/candidate/register" element={<CandidateRegister />} />
          <Route path="/candidate/login" element={<CandidateLogin />} />
          <Route path="/candidate/home" element={<CandidateHome />} />
          
          {/* Interview Routes */}
          <Route path="/interview/loading" element={<InterviewLoading />} />
          <Route path="/interview" element={<InterviewPage />} />
          <Route path="/interview/complete" element={<InterviewComplete />} />
          
          {/* Admin Routes */}
          <Route path="/admin/register" element={<AdminRegister />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/candidate/:id" element={<CandidateDetail />} />
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
