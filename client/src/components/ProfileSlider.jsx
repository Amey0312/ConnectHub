import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const ProfileSlider = ({ isOpen, onClose, user, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: '', email: '', city: '', country: '', profile_image: null
  });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        city: user.city || '',
        country: user.country || '',
        profile_image: null
      });
      setPreview(user.profile_image);
    }
  }, [user]);

  const handleChange = (e) => {
    if (e.target.name === 'profile_image') {
      const file = e.target.files[0];
      setFormData({ ...formData, profile_image: file });
      setPreview(URL.createObjectURL(file)); // Show local preview
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Must use FormData object for file uploads
    const data = new FormData();
    data.append('name', formData.name);
    data.append('email', formData.email);
    data.append('city', formData.city);
    data.append('country', formData.country);
    if (formData.profile_image) {
      data.append('profile_image', formData.profile_image);
    }

    try {
      const res = await api.put('/update-profile', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      localStorage.setItem('user', JSON.stringify(res.data.user));
      onUpdate(res.data.user); // Notify parent to update state
      onClose();
    } catch (err) {
      alert('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`fixed inset-0 z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
      {/* Backdrop */}
      <div className={`absolute inset-0 bg-transparent bg-opacity-80 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose}></div>
      
      {/* Sliding Panel */}
      <div className="absolute right-0 h-full w-full max-w-md bg-white shadow-xl overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Edit Profile</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-xl">&times;</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Image Preview */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <img 
                  src={preview || 'https://via.placeholder.com/150'} 
                  alt="Profile" 
                  className="w-32 h-32 rounded-full object-cover border-4 border-blue-100"
                />
                <label className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full text-white cursor-pointer hover:bg-blue-700">
                  <input type="file" name="profile_image" onChange={handleChange} className="hidden" accept="image/*" />
                  📷
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input name="name" value={formData.name} onChange={handleChange} className="w-full mt-1 p-2 border rounded" required />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input name="email" value={formData.email} onChange={handleChange} className="w-full mt-1 p-2 border rounded" required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">City</label>
                <input name="city" value={formData.city} onChange={handleChange} className="w-full mt-1 p-2 border rounded" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Country</label>
                <input name="country" value={formData.country} onChange={handleChange} className="w-full mt-1 p-2 border rounded" />
              </div>
            </div>

            <div className="pt-4">
              <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 shadow-lg">
                {loading ? 'Updating...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileSlider;