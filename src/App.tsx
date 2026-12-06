/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { VerifyPage } from './pages/VerifyPage';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/verify/:certificateId" element={<VerifyPage />} />
          <Route path="/" element={<Navigate to="/verify/CT68242" replace />} />
          <Route path="*" element={<Navigate to="/verify/CT68242" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
