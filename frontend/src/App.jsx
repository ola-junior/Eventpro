import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import DashboardLayout from './components/layout/DashboardLayout';
import Home from './pages/public/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Events from './pages/public/Events';
import Register from './pages/auth/Register';

// Placeholder components
const Placeholder = ({ title }) => (
  <div className="flex items-center justify-center h-96">
    <div className="text-center">
      <h2 className="text-2xl font-bold text-navy-900 dark:text-white">{title}</h2>
      <p className="text-navy-500 mt-2">This page is coming soon</p>
    </div>
  </div>
);

// Protected Route Component
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading, isAuthenticated } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

// Public layout wrapper
const PublicLayout = ({ children }) => (
  <>
    <Navbar />
    <main className="pt-16 lg:pt-20">{children}</main>
    <Footer />
  </>
);

function AppRoutes() {
  const { user, isAuthenticated } = useAuth();
  
  const getDashboardPath = () => {
    const paths = { admin: '/dashboard/admin', planner: '/dashboard/planner', vendor: '/dashboard/vendor', client: '/dashboard/client' };
    return paths[user?.role] || '/dashboard/client';
  };

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
      <Route path="/events" element={<PublicLayout><Events /></PublicLayout>} />
      <Route path="/events/:slug" element={<PublicLayout><Placeholder title="Event Details" /></PublicLayout>} />
      <Route path="/services" element={<PublicLayout><Placeholder title="Our Services" /></PublicLayout>} />
      <Route path="/pricing" element={<PublicLayout><Placeholder title="Pricing Plans" /></PublicLayout>} />
      <Route path="/about" element={<PublicLayout><Placeholder title="About Us" /></PublicLayout>} />
      <Route path="/contact" element={<PublicLayout><Placeholder title="Contact Us" /></PublicLayout>} />
      <Route path="/blog" element={<PublicLayout><Placeholder title="Blog" /></PublicLayout>} />
      
      {/* Auth Routes */}
      <Route path="/login" element={isAuthenticated ? <Navigate to={getDashboardPath()} replace /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to={getDashboardPath()} replace /> : <Register />} />
      <Route path="/forgot-password" element={<PublicLayout><Placeholder title="Forgot Password" /></PublicLayout>} />
      <Route path="/verify-email/:token" element={<PublicLayout><Placeholder title="Verify Email" /></PublicLayout>} />
      
      {/* Dashboard Routes */}
      <Route path="/dashboard" element={<Navigate to={getDashboardPath()} replace />} />
      
      <Route path="/dashboard/admin" element={<ProtectedRoute roles={['admin']}><DashboardLayout><Placeholder title="Admin Dashboard" /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/planner" element={<ProtectedRoute roles={['planner', 'admin']}><DashboardLayout><Placeholder title="Planner Dashboard" /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/vendor" element={<ProtectedRoute roles={['vendor', 'admin']}><DashboardLayout><Placeholder title="Vendor Dashboard" /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/client" element={<ProtectedRoute><DashboardLayout><Placeholder title="My Dashboard" /></DashboardLayout></ProtectedRoute>} />
      
      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppRoutes />
          <Toaster position="top-right" />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
