import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AboutUs from './components/about/AboutUs';
import Navbar from './components/shared/Navbar';
import HomePage from './components/home/HomePage';
import BrowseCars from './components/browse/BrowseCars';
import CarDetails from './components/details/CarDetails';
import BookingSuccess from './components/booking/BookingSuccess';
import MyBookings from './components/MyBookings/MyBookings';
import BookingSystem from "./components/booking/BookingSystem"
import ContactUsPage from './components/contact/ContactUsPage';
import UserAuth from './components/auth/UserAuth';
import Footer from './components/shared/Footer';
import { CarProvider } from './context/CarContext';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminOrderManagement from './components/admin/OrderManagement';
import AdminRoute from './components/routing/AdminRout';
import ProtectedRoute from './components/routing/ProtectedRoute';
import Fouro4 from './components/fouro4/Fouro4';
import { FaArrowLeft } from 'react-icons/fa';
import './App.css';

import { useLocation, useNavigate } from 'react-router-dom';

function Layout() {
  const location = useLocation();
  const navigate = useNavigate();

  // Check if current path starts with /admin, is order management, or is auth page
  const shouldHideFooter = location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/Admin-Order-Management') ||
    location.pathname === '/auth';

  const isHome = location.pathname === '/';

  return (
    <div className="app-container">
      {!isHome && (
        <button className="back-button-floating" onClick={() => navigate(-1)} aria-label="Go back">
          <FaArrowLeft />
        </button>
      )}
      {!shouldHideFooter && <Navbar />}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/browse" element={<BrowseCars />} />
          <Route path="/cars/:id" element={<CarDetails />} />
          <Route
            path="/book/:id"
            element={
              <ProtectedRoute>
                <BookingSystem />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Booking_Success/:tx_ref"
            element={
              <ProtectedRoute>
                <BookingSuccess />
              </ProtectedRoute>
            }
          />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/contact" element={<ContactUsPage />} />
          <Route path="/auth" element={<UserAuth />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/Admin-Order-Management"
            element={
              <AdminRoute>
                <AdminOrderManagement />
              </AdminRoute>
            }
          />
          <Route path="*" element={<Fouro4 />} />
        </Routes>
      </main>
      {!shouldHideFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <LanguageProvider>
        <AuthProvider>
          <CarProvider>
            <Layout />
          </CarProvider>
        </AuthProvider>
      </LanguageProvider>
    </Router>
  );
}

export default App;
