// src/components/routing/AdminRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from 'react-bootstrap';

const AdminRoute = ({ children }) => {
    const { user } = useAuth();

    // The user object might be loading initially, so you can add a check for that
    if (user === null) {
        // Optional: show a loading spinner while user data is being fetched
        return <div className="text-center p-5"><Spinner animation="border" /></div>;
    }

    return user && user.role === 'admin' ? children : <Navigate to="/" />;
};

export default AdminRoute;