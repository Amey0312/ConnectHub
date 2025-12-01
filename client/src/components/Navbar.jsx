import {useState} from 'react'
import { useNavigate, Link } from 'react-router-dom';
import ProfileSlider from './ProfileSlider';

const Navbar = () => {
  const navigate = useNavigate();
   const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(JSON.parse(localStorage.getItem('user')));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <>
   {/* NAVBAR WITH PROFILE PIC */}
      <nav className="bg-white shadow px-6 py-3 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">GlobalDirectory</h1>
        <div className="flex items-center gap-4">
          <div 
             className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-2 rounded-lg transition"
             onClick={() => setIsProfileOpen(true)} // Open Slider
          >
             <img 
               src={currentUser.profile_image || 'https://via.placeholder.com/40'} 
               alt="Me" 
               className="w-10 h-10 rounded-full object-cover border"
             />
             <span className="font-medium text-gray-700">{currentUser.name}</span>
          </div>

          <button onClick={handleLogout} className='bg-blue-400 p-2 rounded-sm hover:bg-blue-200 pointer'>Logout</button>
        </div>
      </nav>

      {/* SLIDER COMPONENT */}
      <ProfileSlider
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)} 
        user={currentUser}
        onUpdate={(updatedUser) => setCurrentUser(updatedUser)}
      />
      </>
  );
};

export default Navbar;