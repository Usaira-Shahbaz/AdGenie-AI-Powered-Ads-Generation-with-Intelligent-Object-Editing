import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// Synchronous auth check — no useEffect, no blink
function getAuthState() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  if (!token || !user) return { auth: false, reason: 'no_token' };

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.exp * 1000 < Date.now()) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return { auth: false, reason: 'expired' };
    }
    const parsedUser = JSON.parse(user);
    return { auth: true, user: parsedUser };
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return { auth: false, reason: 'invalid' };
  }
}

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const { auth } = getAuthState();

  if (!auth) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;

// Export helper so other components can use it
export { getAuthState };
