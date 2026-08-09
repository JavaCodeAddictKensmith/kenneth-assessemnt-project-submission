import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  onLoginClick: () => void;
  onRegisterClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onLoginClick, onRegisterClick }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Brand */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl">💻</span>
            <span className="text-xl font-bold text-purple-600">PeersConnect</span>
          </Link>

          {/* Navigation Links */}
          {isAuthenticated && user && (
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/dashboard" className="text-gray-600 hover:text-purple-600 transition-colors">
                Dashboard
              </Link>
              <Link to="/users" className="text-gray-600 hover:text-purple-600 transition-colors">
                Find Developers
              </Link>
              <Link to="/connections" className="text-gray-600 hover:text-purple-600 transition-colors">
                My Network
              </Link>
              <Link to="/profile" className="text-gray-600 hover:text-purple-600 transition-colors">
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 border-2 border-purple-600 text-purple-600 rounded-lg hover:bg-purple-600 hover:text-white transition-colors"
              >
                Logout
              </button>
            </div>
          )}

          {/* Auth Buttons */}
          {!isAuthenticated && (
            <div className="flex space-x-3">
              <button
                onClick={onLoginClick}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Login
              </button>
              <button
                onClick={onRegisterClick}
                className="px-4 py-2 border-2 border-purple-600 text-purple-600 rounded-lg hover:bg-purple-600 hover:text-white transition-colors"
              >
                Register
              </button>
            </div>
          )}

          {/* Mobile menu button */}
          <button className="md:hidden text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;