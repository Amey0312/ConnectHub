import React, { useState } from 'react';
import api from '../utils/api';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [credentials, setCredentials] = useState({ phone_number: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => setCredentials({ ...credentials, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/login', credentials);
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="flex min-h-screen ">
      {/* Left Side - Illustration Area */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-orange-300 via-orange-400 to-yellow-400 relative overflow-hidden justify-center items-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 flex items-center justify-center bg-white/20 rounded-full backdrop-blur-sm">
            <svg viewBox="0 0 24 24" className="w-10 h-10 fill-white">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" />
              <circle cx="12" cy="12" r="3" fill="none" stroke="white" strokeWidth="2" />
            </svg>
          </div>
          <span className="text-5xl font-semibold text-white tracking-wide drop-shadow-md">ConnectHub</span>
        </div>
      </div>

      {/* Right Side - Form Area */}
      <div className="w-full lg:w-1/2 bg-white flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 lg:p-8">
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-8 h-8 fill-[#8B4513]">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" />
                <circle cx="12" cy="12" r="3" fill="none" stroke="#8B4513" strokeWidth="2" />
              </svg>
            </div>
            <span className="text-xl font-semibold text-[#8B4513]">ConnectHub</span>
          </div>

        </div>

        {/* Form Container */}
        <div className="flex-1 flex items-center justify-center px-6 lg:px-12 py-8">
          <div className="w-full max-w-md">
            <h1 className="text-4xl lg:text-5xl font-bold text-orange-500 mb-2">Welcome Back.</h1>
            <p className="text-gray-600 mb-8">Find balance in your connections.</p>

            {error && <div className="p-3 mb-6 text-sm text-red-700 bg-red-100 rounded-md">{error}</div>}

            <form onSubmit={handleLogin} className="space-y-6">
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

              <button
                type="submit"
                className="w-full px-6 py-4 bg-orange-500 text-white font-bold rounded-lg hover:bg-orange-600 transition duration-200 shadow-lg hover:shadow-xl"
              >
                SIGN IN
              </button>
            </form>

            {/* Social Sign-In */}
            <div className="mt-8">
              <p className="text-sm text-center text-gray-600">
                Don't have an account? <Link to="/register" className="font-semibold text-orange-500 hover:text-orange-600">Sign Up.</Link>
              </p>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;