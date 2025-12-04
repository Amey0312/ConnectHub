import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = ({ onProfileClick }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // Menu items config
  const menuItems = [
    // Use the passed onProfileClick function for the Profile action
    { icon: 'user', label: 'Profile', action: onProfileClick },
  ];

  const getIcon = (iconName) => {
    switch (iconName) {
      case 'user':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    // Fixed Sidebar
    <div className="w-20 bg-gray-800 fixed inset-y-0 left-0 z-10 flex flex-col items-center py-6">
      {/* Logo */}
      <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center mb-8 cursor-pointer" onClick={() => navigate('/dashboard')}>
        <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 20 20">
            <path fill="#fbf9f9" d="M18.178 11.373a.7.7 0 0 1 .7.7v5.874c.027.812-.071 1.345-.434 1.68c-.338.311-.828.4-1.463.366H3.144C2.5 19.961 2 19.7 1.768 19.173c-.154-.347-.226-.757-.226-1.228v-5.873a.7.7 0 0 1 1.4 0v5.873c0 .232.026.42.07.562l.036.098l-.003-.01c.001-.013.03-.008.132-.002h13.84c.245.014.401 0 .456-.001l.004-.001c-.013-.053.012-.27 0-.622v-5.897a.7.7 0 0 1 .701-.7ZM10.434 0c.264 0 .5.104.722.297l8.625 8.139a.7.7 0 1 1-.962 1.017l-8.417-7.944l-9.244 7.965a.7.7 0 0 1-.915-1.06L9.689.277l.086-.064c.214-.134.428-.212.66-.212Z"/>
        </svg>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 space-y-4 justify-center">
        {menuItems.map((item, index) => (
          <button
            key={index}
            onClick={() => item.action ? item.action() : navigate(item.path)}
            className={`w-12 h-12 flex items-center justify-center rounded-lg transition-colors ${
              // Highlight if path matches (optional logic)
              'text-gray-400 hover:bg-gray-700 hover:text-white'
            }`}
            title={item.label}
          >
            {getIcon(item.icon)}
          </button>
        ))}
      </nav>

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="w-12 h-12 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-700 hover:text-white transition-colors"
        title="Logout"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
      </button>
    </div>
  );
};

export default Sidebar;