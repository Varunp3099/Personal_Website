import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { PortfolioProvider } from './context/PortfolioContext';
import { ToastProvider } from './components/shared/Toast';
import { PortfolioPage } from './pages/PortfolioPage';

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <PortfolioProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<PortfolioPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </PortfolioProvider>
    </MotionConfig>
  );
};

export default App;
