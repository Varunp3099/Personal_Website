import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { PortfolioProvider } from './context/PortfolioContext';
import { ToastProvider } from './components/shared/Toast';
import { AdminPage } from './pages/AdminPage';

export const AdminApp: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <PortfolioProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </PortfolioProvider>
    </MotionConfig>
  );
};

export default AdminApp;
