import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Navbar from '../components/Navbar';

const AddContact = () => {
  const [formData, setFormData] = useState({ name: '', phone_number: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // The backend endpoint defined in Task 1
      await api.post('/contacts', formData);
      // On success, go back to dashboard to see the new contact
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add contact. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Add New Contact</h2>
            <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-gray-700">
              Cancel
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input 
                name="name" 
                type="text" 
                placeholder="e.g. John Doe"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required 
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input 
                name="phone_number" 
                type="text" 
                placeholder="e.g. 9876543210"
                value={formData.phone_number}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required 
              />
              <p className="text-xs text-gray-400 mt-1">
                Note: This contact will be visible only to you.
              </p>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className={`w-full py-2 px-4 text-white rounded-md font-semibold transition
                ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}
              `}
            >
              {loading ? 'Saving...' : 'Save Contact'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddContact;