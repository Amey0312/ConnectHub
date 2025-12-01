import React, { useState } from 'react';
import api from '../utils/api';
import { useLocation, useNavigate } from 'react-router-dom';

const VerifyOtp = () => {
  const [otp, setOtp] = useState('');
  const [msg, setMsg] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const phone_number = location.state?.phone;

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      await api.post('/verify-otp', { phone_number, otp });
      navigate('/login');
    } catch (err) {
      setMsg(err.response?.data?.error || 'Verification failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-sm p-6 bg-white rounded-lg shadow-md text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Verify Account</h2>
        <p className="text-gray-500 mb-6 text-sm">Enter the code sent to your email.</p>
        
        {msg && <div className="p-2 mb-4 text-sm text-red-700 bg-red-100 rounded">{msg}</div>}
        
        <form onSubmit={handleVerify}>
          <input 
            type="text" 
            placeholder="XXXXXX" 
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-full px-4 py-3 text-center text-xl tracking-widest border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 mb-6"
            maxLength="6"
            required 
          />
          <button type="submit" className="w-full px-4 py-2 text-white bg-green-600 rounded-md hover:bg-green-700">
            Verify Email
          </button>
        </form>
      </div>
    </div>
  );
};

export default VerifyOtp;