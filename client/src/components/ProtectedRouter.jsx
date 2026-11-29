import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = () => {
   const rawUser = localStorage.getItem('user');

   if (!rawUser || rawUser === 'undefined' || rawUser === 'null') {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      return <Navigate to="/auth" replace />;
   }

   try {
      const parsed = JSON.parse(rawUser);
      const isValidUser = Boolean(parsed && (parsed.id || parsed._id || parsed.email || parsed.username));
      if (!isValidUser) {
         localStorage.removeItem('user');
         localStorage.removeItem('token');
         return <Navigate to="/auth" replace />;
      }
      return <Outlet />;
   } catch {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      return <Navigate to="/auth" replace />;
   }
};

export default ProtectedRoute;