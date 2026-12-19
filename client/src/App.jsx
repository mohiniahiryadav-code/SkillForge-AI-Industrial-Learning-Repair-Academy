import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ExploreMachines from './pages/ExploreMachines';
import KnowledgeBank from './pages/KnowledgeBank';
import MachineDetail from './pages/MachineDetail';
import LearningAcademy from './pages/LearningAcademy';
import LiveTrainingLab from './pages/LiveTrainingLab';
import SmartGlassesLab from './pages/SmartGlassesLab';
import VideoDataBank from './pages/VideoDataBank';
import AIAssistant from './pages/AIAssistant';
import RepairSimulator from './pages/RepairSimulator';
import Assessments from './pages/Assessments';
import MyProgress from './pages/MyProgress';
import Certificates from './pages/Certificates';
import Settings from './pages/Settings';
import Analytics from './pages/Analytics';
import AdminConsole from './pages/AdminConsole';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-muted">Loading SkillForge AI...</div>;
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="machines" element={<ExploreMachines />} />
            <Route path="knowledge-bank" element={<KnowledgeBank />} />
            <Route path="knowledge-bank/:slug" element={<MachineDetail />} />
            <Route path="academy" element={<LearningAcademy />} />
            <Route path="academy/:slug" element={<LearningAcademy />} />
            <Route path="live-lab" element={<LiveTrainingLab />} />
            <Route path="smart-glasses" element={<SmartGlassesLab />} />
            <Route path="video-bank" element={<VideoDataBank />} />
            <Route path="ai-assistant" element={<AIAssistant />} />
            <Route path="simulator" element={<RepairSimulator />} />
            <Route path="assessments" element={<Assessments />} />
            <Route path="progress" element={<MyProgress />} />
            <Route path="certificates" element={<Certificates />} />
            <Route path="settings" element={<Settings />} />
            <Route
              path="analytics"
              element={
                <ProtectedRoute roles={['trainer', 'admin']}>
                  <Analytics />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminConsole />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
