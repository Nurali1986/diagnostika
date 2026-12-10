import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useNavigate } from 'react-router-dom';
import './styles/legacy.css';
import './styles/app.css';
import { AuthGate, useAuth } from './auth.jsx';
import Home from './pages/Home.jsx';
import DiagLayout, { ShareLayout, useDiag } from './pages/DiagLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import AuditPage from './pages/AuditPage.jsx';
import AdminBench from './pages/AdminBench.jsx';
import Bottleneck from './pages/Bottleneck.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import IndustryPage from './pages/IndustryPage.jsx';
import { ProblemsPage, RoadmapPage, ProposalPage } from './pages/ReportPages.jsx';
import { TeamPage, MoneyPage, ProgressPage } from './pages/TeamPages.jsx';
import { AdminUsers, AdminQuestions, AdminPrices } from './pages/AdminPages.jsx';
import AdminStages from './pages/AdminStages.jsx';
import SspPage from './pages/SspPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import TannarxPage from './pages/TannarxPage.jsx';
import ContentPage from './pages/ContentPage.jsx';
import MStrategyPage from './pages/MStrategyPage.jsx';
import FModelPage from './pages/FModelPage.jsx';
import { InstrumentSoon } from './pages/Sidebar.jsx';
import AuditSwitch from './pages/ExpressAudit.jsx';
import TarifPage from './pages/TarifPage.jsx';
import ConsultPage from './pages/ConsultPage.jsx';
import AdminRequests from './pages/AdminRequests.jsx';
import PublicAudit from './pages/PublicAudit.jsx';
import Landing from './pages/Landing.jsx';

// Ichki sahifalar faqat tizimga kirgan foydalanuvchiga ochiladi
const Private = () => <AuthGate><Outlet /></AuthGate>;
// Bosh sahifa: biznes egasi uchun — tijorat taklifi (landing), jamoa a'zolari uchun — bizneslar ro'yxati
const Root = () => {
  const { user } = useAuth();
  const nav = useNavigate();
  return user.role === 'ega' ? <Landing user={user} onRegister={() => nav('/bizneslar')} onLogin={() => nav('/bizneslar')} /> : <Navigate to="/bizneslar" replace />;
};
// Rol bo'yicha cheklangan sahifalar (server ham alohida tekshiradi)
const Only = ({ admin, children }) => { const a = useAuth(); return (admin ? a.isAdmin : a.isFull) ? children : <Navigate to="/" replace />; };
// Biznes ichidagi sahifa: huquq bo'lmasa Dashboardga qaytaradi
const Need = ({ can, children }) => { const d = useDiag(); return can(d) ? children : <Navigate to=".." replace />; };

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      {/* Biznes egasi uchun havola — login talab qilinmaydi */}
      <Route path="/s/:token" element={<ShareLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="progress" element={<ProgressPage />} />
      </Route>
      {/* Ochiq bepul diagnostika — ro'yxatdan o'tmasdan */}
      <Route path="/diagnostika" element={<PublicAudit />} />
      <Route element={<Private />}>
        <Route path="/" element={<Root />} />
        <Route path="/bizneslar" element={<Home />} />
        <Route path="/d/:id" element={<DiagLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="cjm" element={<AuditSwitch kind="cjm" key="cjm" />} />
          <Route path="tarif" element={<TarifPage />} />
          <Route path="konsultatsiya" element={<ConsultPage />} />
          <Route path="bottleneck" element={<Bottleneck />} />
          <Route path="profil" element={<Need can={d => d.fullEdit}><ProfilePage /></Need>} />
          <Route path="yonalish" element={<Navigate to="../profil" replace />} /> {/* yo‘nalish endi Kompaniya profilida tanlanadi */}
          <Route path="muammolar" element={<ProblemsPage />} />
          <Route path="reja" element={<RoadmapPage />} />
          <Route path="taklif" element={<Need can={d => d.access.money}><ProposalPage /></Need>} />
          <Route path="ejm" element={<AuditSwitch kind="ejm" key="ejm" />} />
          <Route path="ssp" element={<SspPage />} />
          <Route path="ishlar" element={<TasksPage />} />
          <Route path="tannarx" element={<TannarxPage />} />
          <Route path="kontent" element={<ContentPage />} />
          <Route path="marketing-reja" element={<MStrategyPage />} />
          <Route path="moliya-model" element={<FModelPage />} />
          <Route path="i/:key" element={<InstrumentSoon />} />
          <Route path="jamoa" element={<TeamPage />} />
          <Route path="pullar" element={<MoneyPage />} />
          <Route path="progress" element={<ProgressPage />} />
        </Route>
        <Route path="/admin/users" element={<Only><AdminUsers /></Only>} />
        <Route path="/admin/arizalar" element={<Only><AdminRequests /></Only>} />
        <Route path="/admin/savollar" element={<Only admin><AdminQuestions /></Only>} />
        <Route path="/admin/voronka" element={<Only admin><AdminStages /></Only>} />
        <Route path="/admin/narxlar" element={<Only><AdminPrices /></Only>} />
        <Route path="/admin/benchmarks" element={<Only><AdminBench /></Only>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  </BrowserRouter>
);
