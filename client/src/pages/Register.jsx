import React, { useState } from 'react';
import api from '../utils/api';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', phone_number: '', email: '', password: '', city: '', country: ''
  });
  const [error, setError] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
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

  return (
    <div className="flex min-h-screen">
      {/* Left Side - Illustration Area */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-orange-300 via-orange-400 to-yellow-400 relative overflow-hidden">
        <div className="absolute top-8 left-8 flex items-center gap-2">
          <div className="w-8 h-8 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-8 h-8 fill-[#8B4513]">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
              <circle cx="12" cy="12" r="3" fill="none" stroke="#8B4513" strokeWidth="2"/>
            </svg>
          </div>
          <span className="text-2xl font-semibold text-[#8B4513]">ConnectHub</span>
        </div>
        
        {/* Yoga/Meditation Illustration */}
        <div className="flex items-center justify-center h-full px-12">
          <div className="relative">
            {/* Person in tree pose */}
            <svg viewBox="0 0 300 500" className="w-full max-w-md h-auto">
              {/* Background shapes */}
              <rect x="50" y="100" width="200" height="250" fill="#FED7AA" opacity="0.3" rx="10"/>
              <rect x="80" y="80" width="140" height="180" fill="#FDBA74" opacity="0.2" rx="8"/>
              
              {/* Person */}
              <circle cx="150" cy="180" r="25" fill="#FFF5E6"/>
              
              {/* Body - white top */}
              <rect x="135" y="205" width="30" height="80" fill="white" rx="5"/>
              
              {/* Arms raised */}
              <rect x="120" y="205" width="12" height="60" fill="#FFF5E6" rx="6" transform="rotate(-45 126 235)"/>
              <rect x="168" y="205" width="12" height="60" fill="#FFF5E6" rx="6" transform="rotate(45 174 235)"/>
              
              {/* Legs */}
              <rect x="140" y="285" width="18" height="120" fill="#8B4513" rx="9"/>
              <rect x="142" y="285" width="14" height="40" fill="#A0522D" rx="7" transform="rotate(30 149 305)"/>
              
              {/* Bonsai tree */}
              <rect x="220" y="320" width="40" height="30" fill="#D4A574" rx="3"/>
              <rect x="225" y="305" width="30" height="15" fill="#8B4513" rx="2"/>
              <circle cx="230" cy="295" r="8" fill="#6B8E23"/>
              <circle cx="250" cy="290" r="6" fill="#6B8E23"/>
              <circle cx="240" cy="285" r="7" fill="#6B8E23"/>
              
              {/* Vase */}
              <rect x="60" y="340" width="25" height="35" fill="#D4A574" rx="3"/>
              <path d="M 60 340 Q 72.5 330 85 340 L 85 355 L 60 355 Z" fill="#C19A6B"/>
            </svg>
          </div>
        </div>
      </div>

      {/* Right Side - Form Area */}
      <div className="w-full lg:w-1/2 bg-white flex flex-col">
    
       

        {/* Form Container */}
        <div className="flex-1 flex items-center justify-center px-6 lg:px-12 py-4 overflow-y-auto">
          <div className="w-full max-w-md">
            <h1 className="text-4xl lg:text-5xl font-bold text-orange-500 mb-2">Sign Up For Free.</h1>
            <p className="text-gray-600 mb-8">Find balance in your mind.</p>
            
            {error && <div className="p-3 mb-6 text-sm text-red-700 bg-red-100 rounded-md">{error}</div>}
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  <input 
                    name="phone_number" 
                    onChange={handleChange}
                    placeholder="Enter phone number..."
                    className="w-full px-4 py-3 border-2 border-orange-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-500"
                    required 
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input 
                    name="name" 
                    onChange={handleChange}
                    placeholder="Enter full name..."
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-500"
                    required 
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                <input 
                  name="email" 
                  type="email" 
                  onChange={handleChange}
                  placeholder="Enter email address..."
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-500"
                  required 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input 
                  name="password" 
                  type="password" 
                  onChange={handleChange}
                  placeholder="Enter password..."
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-500"
                  required 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                  <input 
                    name="city" 
                    onChange={handleChange}
                    placeholder="Enter city..."
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                  <input 
                    name="country" 
                    onChange={handleChange}
                    placeholder="Enter country..."
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Terms and Conditions */}
              <div className="flex items-start gap-3">
                <input 
                  type="checkbox" 
                  id="terms"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-1 w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                />
                <label htmlFor="terms" className="text-sm text-gray-700">
                  I accept to the <span className="font-semibold text-orange-500 cursor-pointer hover:underline">Terms and Conditions</span>, and I agree to the terms of <span className="font-semibold text-orange-500 cursor-pointer hover:underline">Privacy Policy</span>.
                </label>
              </div>

              <button 
                type="submit" 
                className="w-full px-6 py-4 bg-orange-500 text-white font-bold rounded-lg hover:bg-orange-600 transition duration-200 shadow-lg hover:shadow-xl"
              >
                SIGN UP
              </button>
            </form>

            {/* Social Sign-In */}
            <div className="mt-8">
              <p className="text-sm text-center text-gray-600">
            Already have an account? <Link to="/login" className="font-semibold text-orange-500 hover:text-orange-600">Sign In.</Link>
          </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;