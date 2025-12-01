
import { useNavigate, Link } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/dashboard" className="text-xl font-bold tracking-wide">
          Global Directory
        </Link>
        <div className="flex items-center space-x-4">
          <span className="text-sm opacity-90">Hello, {user.name}</span>
          <button 
            onClick={handleLogout} 
            className="bg-blue-700 px-3 py-1 rounded hover:bg-blue-800 text-sm transition"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;