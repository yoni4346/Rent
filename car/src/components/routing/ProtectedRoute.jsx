// src/components/routing/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from 'react-bootstrap';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="text-center p-5"><Spinner animation="border" /></div>;
    }

    return user ? children : <Navigate to="/auth" />;
};

export default ProtectedRoute;
