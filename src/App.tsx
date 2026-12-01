import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { InvitationProvider } from './context/InvitationContext';
import { LandingPage } from './pages/LandingPage';
import { InvitationPage } from './pages/InvitationPage';
import { NotFoundInvitePage } from './pages/NotFoundInvitePage';
import { Loading } from './pages/Loading';

export const App: React.FC = () => {
  return (
    <InvitationProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/invite/:role" element={<InvitationPage />} />
          <Route path="/loading" element={<Loading />} />
          <Route path="/convite-nao-encontrado" element={<NotFoundInvitePage />} />
          <Route path="*" element={<Navigate to="/convite-nao-encontrado" replace />} />
        </Routes>
      </BrowserRouter>

      <ToastContainer position="top-right" autoClose={4000} hideProgressBar={false} theme="dark" />
    </InvitationProvider>
  );
};

export default App;