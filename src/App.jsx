import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import RoadmapGenerator from './pages/RoadmapGenerator';
import MentorChat from './pages/MentorChat';
import MyRoadmaps from './pages/MyRoadmaps';
import './App.css';

function AppContent() {
  const location = useLocation();
  const isAuthPage = ['/dashboard', '/roadmap', '/mentor-chat', '/my-roadmaps'].includes(location.pathname);

  return (
    <div className="app">
      {!isAuthPage && <Navbar />}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected routes — redirect to /login if not authenticated */}
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="/roadmap" element={
            <ProtectedRoute><RoadmapGenerator /></ProtectedRoute>
          } />
          <Route path="/mentor-chat" element={
            <ProtectedRoute><MentorChat /></ProtectedRoute>
          } />
          <Route path="/my-roadmaps" element={
            <ProtectedRoute><MyRoadmaps /></ProtectedRoute>
          } />
        </Routes>
      </main>
      {!isAuthPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
