import { Navigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { APP_ROUTES } from '../constants/routes';

export const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>Loading...</div>;
  }

  if (isAuthenticated) {
    return <Navigate to={APP_ROUTES.private.dashboard} replace />;
  }

  return children;
};
