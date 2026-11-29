import React from 'react';
import { BrowserRouter, Routes, Route, useParams, Navigate } from 'react-router-dom';
import Lobby from './pages/Lobby.jsx';
import LoungeDashboard from './pages/LoungeDashboard.jsx';
import AuthForm from './components/AuthForm.jsx';
import ProtectedRoute from './components/ProtectedRouter.jsx';

const LoungeRouteWrapper = () => {
  const { id } = useParams();
  return <LoungeDashboard loungeId={id} />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthForm />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Lobby />} />
          <Route path="/lounge/:id" element={<LoungeRouteWrapper />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;