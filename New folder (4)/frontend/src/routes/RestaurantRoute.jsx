import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

const RestaurantRoute = ({ children }) => {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const roles = useSelector((state) => state.auth.roles);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!roles.includes('restaurant') && !roles.includes('admin')) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default RestaurantRoute;
