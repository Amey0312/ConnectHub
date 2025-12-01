import React, { useState } from 'react';
import api from '../utils/api';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', phone_number: '', email: '', password: '', city: '', country: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/register', formData);
      navigate('/verify-otp', { state: { phone: formData.phone_number } });
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  const inputClass = "w-full px-4 py-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-600";

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Create Account</h2>
        
        {error && <div className="p-2 mb-4 text-sm text-red-700 bg-red-100 rounded">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4">
            <input name="name" placeholder="Full Name" onChange={handleChange} className={inputClass} required />
            <input name="phone_number" placeholder="Phone Number" onChange={handleChange} className={inputClass} required />
            <input name="email" type="email" placeholder="Email Address" onChange={handleChange} className={inputClass} required />
            <input name="password" type="password" placeholder="Password" onChange={handleChange} className={inputClass} required />
            
            <div className="grid grid-cols-2 gap-2">
                <input name="city" placeholder="City" onChange={handleChange} className={inputClass} />
                <input name="country" placeholder="Country" onChange={handleChange} className={inputClass} />
            </div>

            <button type="submit" className="w-full px-4 py-2 mt-4 text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none">
              Sign Up
            </button>
          </div>
        </form>
        
        <p className="mt-4 text-sm text-center text-gray-600">
          Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;