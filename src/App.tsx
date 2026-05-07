import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { RoleProtectedRoute } from "@/components/auth/RoleProtectedRoute";
import Index from "./pages/Index";
import TesteTDAH from "./pages/TesteTDAH";
import AssessmentTest from "./pages/AssessmentTest";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Assessments from "./pages/Assessments";
import Children from "./pages/Children";
import Users from "./pages/Users";
import Payments from "./pages/Payments";
import Plans from "./pages/Plans";
import Analytics from "./pages/Analytics";
import AffiliatePanel from "./pages/AffiliatePanel";
import MyTriages from "./pages/MyTriages";
import MyChildren from "./pages/MyChildren";
import ProfessionalDashboard from "./pages/ProfessionalDashboard";
import ResponsibleDashboard from "./pages/ResponsibleDashboard";
import SchoolDashboard from "./pages/SchoolDashboard";
import SelectAssessmentType from "./pages/SelectAssessmentType";
import Patients from "./pages/Patients";
import TherapyGames from "./pages/TherapyGames";
import Auth from "./pages/Auth";
import Settings from "./pages/Settings";
import AdminSettings from "./pages/AdminSettings";
import LinkAssessment from "./pages/LinkAssessment";
import ConsultAssessment from "./pages/ConsultAssessment";
import ViewReport from "./pages/ViewReport";
import AssessmentAssistant from "./pages/AssessmentAssistant";
import Support from "./pages/Support";
import PublicSupport from "./pages/PublicSupport";
import NotFound from "./pages/NotFound";
// Games
import MemoryMatch from "./pages/games/MemoryMatch";
import FocusTrainer from "./pages/games/FocusTrainer";
import SpeechSounds from "./pages/games/SpeechSounds";
import VisualPerception from "./pages/games/VisualPerception";
import ListeningSkills from "./pages/games/ListeningSkills";
import FineMotor from "./pages/games/FineMotor";
import PuzzleLogic from "./pages/games/PuzzleLogic";
import MathGames from "./pages/games/MathGames";
import ReadingAdventure from "./pages/games/ReadingAdventure";
import SocialSkills from "./pages/games/SocialSkills";
import CalmZone from "./pages/games/CalmZone";
import SequenceMaster from "./pages/games/SequenceMaster";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/suporte" element={<PublicSupport />} />
            <Route path="/teste-tdah" element={<TesteTDAH />} />
            
            {/* Assessment Routes */}
            {/* Rotas de avaliação - PÚBLICAS (não requerem autenticação) */}
            <Route path="/avaliacao/selecionar" element={<SelectAssessmentType />} />
            <Route path="/avaliacao/assistente-ia" element={<AssessmentAssistant />} />
            <Route path="/avaliacao/:type/iniciar" element={<AssessmentTest />} />
            <Route path="/avaliacao/consultar" element={<ConsultAssessment />} />
            <Route path="/avaliacao/relatorio/:id" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <ViewReport />
              </RoleProtectedRoute>
            } />
            
            {/* Games Routes - Available for authenticated users */}
            <Route path="/jogos-terapeuticos" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <TherapyGames />
              </RoleProtectedRoute>
            } />
            {/* Admin Routes */}
            <Route path="/dashboard" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <Dashboard />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/analytics" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <Analytics />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/reports" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <Reports />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/assessments" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <Assessments />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/children" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <Children />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/users" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <Users />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/payments" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <Payments />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/plans" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <Plans />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/vendas" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <AffiliatePanel />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/triagens" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <MyTriages />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/criancas" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <MyChildren />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/patients" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <Patients />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/settings" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <AdminSettings />
              </RoleProtectedRoute>
            } />
            <Route path="/dashboard/*" element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <Dashboard />
              </RoleProtectedRoute>
            } />
            
            {/* Professional Routes */}
            <Route path="/profissional/dashboard" element={
              <RoleProtectedRoute allowedRoles={['professional']}>
                <ProfessionalDashboard />
              </RoleProtectedRoute>
            } />
            <Route path="/profissional/patients" element={
              <RoleProtectedRoute allowedRoles={['professional']}>
                <Patients />
              </RoleProtectedRoute>
            } />
            <Route path="/profissional/triagens" element={
              <RoleProtectedRoute allowedRoles={['professional']}>
                <MyTriages />
              </RoleProtectedRoute>
            } />
            <Route path="/profissional/reports" element={
              <RoleProtectedRoute allowedRoles={['professional']}>
                <Reports />
              </RoleProtectedRoute>
            } />
            <Route path="/profissional/vendas" element={
              <RoleProtectedRoute allowedRoles={['professional']}>
                <AffiliatePanel />
              </RoleProtectedRoute>
            } />
            <Route path="/profissional/settings" element={
              <RoleProtectedRoute allowedRoles={['professional']}>
                <Settings />
              </RoleProtectedRoute>
            } />
            <Route path="/profissional/schedule" element={
              <RoleProtectedRoute allowedRoles={['professional']}>
                <Dashboard />
              </RoleProtectedRoute>
            } />
            
            {/* Parent/Responsável Routes */}
            <Route path="/responsaveis/dashboard" element={
              <RoleProtectedRoute allowedRoles={['parent']}>
                <ResponsibleDashboard />
              </RoleProtectedRoute>
            } />
            <Route path="/responsaveis/criancas" element={
              <RoleProtectedRoute allowedRoles={['parent']}>
                <MyChildren />
              </RoleProtectedRoute>
            } />
            <Route path="/responsaveis/triagens" element={
              <RoleProtectedRoute allowedRoles={['parent']}>
                <MyTriages />
              </RoleProtectedRoute>
            } />
            <Route path="/responsaveis/reports" element={
              <RoleProtectedRoute allowedRoles={['parent']}>
                <Reports />
              </RoleProtectedRoute>
            } />
            <Route path="/responsaveis/vendas" element={
              <RoleProtectedRoute allowedRoles={['parent']}>
                <AffiliatePanel />
              </RoleProtectedRoute>
            } />
            <Route path="/responsaveis/vincular-triagem" element={
              <RoleProtectedRoute allowedRoles={['parent']}>
                <LinkAssessment />
              </RoleProtectedRoute>
            } />
            <Route path="/responsaveis/suporte" element={
              <RoleProtectedRoute allowedRoles={['parent']}>
                <Support />
              </RoleProtectedRoute>
            } />
            <Route path="/responsaveis/settings" element={
              <RoleProtectedRoute allowedRoles={['parent']}>
                <Settings />
              </RoleProtectedRoute>
            } />
            
            {/* School Routes */}
            <Route path="/escolas/dashboard" element={
              <RoleProtectedRoute allowedRoles={['school']}>
                <SchoolDashboard />
              </RoleProtectedRoute>
            } />
            <Route path="/escolas/patients" element={
              <RoleProtectedRoute allowedRoles={['school']}>
                <Patients />
              </RoleProtectedRoute>
            } />
            <Route path="/escolas/triagens" element={
              <RoleProtectedRoute allowedRoles={['school']}>
                <MyTriages />
              </RoleProtectedRoute>
            } />
            <Route path="/escolas/reports" element={
              <RoleProtectedRoute allowedRoles={['school']}>
                <Reports />
              </RoleProtectedRoute>
            } />
            <Route path="/escolas/settings" element={
              <RoleProtectedRoute allowedRoles={['school']}>
                <Settings />
              </RoleProtectedRoute>
            } />
            
            {/* Individual Game Routes - Available for authenticated users */}
            <Route path="/jogos/memoria" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <MemoryMatch />
              </RoleProtectedRoute>
            } />
            <Route path="/jogos/foco" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <FocusTrainer />
              </RoleProtectedRoute>
            } />
            <Route path="/jogos/sons" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <SpeechSounds />
              </RoleProtectedRoute>
            } />
            <Route path="/jogos/percepcao-visual" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <VisualPerception />
              </RoleProtectedRoute>
            } />
            <Route path="/jogos/escuta" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <ListeningSkills />
              </RoleProtectedRoute>
            } />
            <Route path="/jogos/motor" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <FineMotor />
              </RoleProtectedRoute>
            } />
            <Route path="/jogos/logica" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <PuzzleLogic />
              </RoleProtectedRoute>
            } />
            <Route path="/jogos/matematica" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <MathGames />
              </RoleProtectedRoute>
            } />
            <Route path="/jogos/leitura" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <ReadingAdventure />
              </RoleProtectedRoute>
            } />
            <Route path="/jogos/social" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <SocialSkills />
              </RoleProtectedRoute>
            } />
            <Route path="/jogos/calma" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <CalmZone />
              </RoleProtectedRoute>
            } />
            <Route path="/jogos/sequencias" element={
              <RoleProtectedRoute allowedRoles={['parent', 'professional', 'school', 'admin']}>
                <SequenceMaster />
              </RoleProtectedRoute>
            } />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
