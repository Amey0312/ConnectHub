import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import ProfileSlider from '../components/ProfileSlider';

const PersonDetails = () => {
  const { phone } = useParams();
  const navigate = useNavigate();
  const [details, setDetails] = useState(null);
  const [msg, setMsg] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const currentUser = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchDetails();
  }, [phone]);

  const fetchDetails = async () => {
    try {
      const res = await api.get(`/person/${phone}`);
      setDetails(res.data);
    } catch (err) {
      setMsg("Failed to load details.");
    }
  };

  const handleToggleSpam = async () => {
    try {
      const res = await api.post('/mark-spam', { phone_number: phone });
      
      setDetails(prev => ({
        ...prev,
        user_voted: res.data.action === 'marked',
        spam_score: res.data.new_stats.score,
        spam_status: res.data.new_stats.status
      }));
      
      setMsg(res.data.message);
    } catch (err) {
      setMsg('Failed to update spam status');
    }
  };

  // UPDATED: Function to send state back to Dashboard
  const handleBack = () => {
    // Navigate to root/dashboard and pass the updated details object
    // Dashboard will need to check location.state.updatedContact
    navigate('/', { state: { updatedContact: details } });
  };

  if (!details) {
    return (
      <div className="flex min-h-screen bg-gray-100">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading Profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* UPDATED: Button uses handleBack instead of navigate(-1) */}
            <button
              onClick={handleBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-2xl font-bold text-gray-900 ml-6">Contact Details</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div 
              className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-2 rounded-lg transition"
              onClick={() => setIsProfileOpen(true)}
            >
              <img
                src={currentUser?.profile_image || 'https://via.placeholder.com/40'}
                alt={currentUser?.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              <span className="text-sm font-medium text-gray-700">{currentUser?.name || 'User'}</span>
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Profile Overview Card */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-4xl font-bold text-white">
                    {details.name ? details.name[0].toUpperCase() : '#'}
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-1">{details.name || "Unknown Caller"}</h2>
                    <p className="text-lg text-gray-600 font-mono">{details.phone_number}</p>
                    {details.email && (
                      <p className="text-sm text-gray-500 mt-1">{details.email}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Spam Status Card */}
              <div className={`p-6 rounded-lg border-2 flex justify-between items-center transition-colors mb-6
                ${details.spam_score > 0 ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wide text-gray-600">
                    Global Spam Score
                  </span>
                  <div className="flex items-baseline mt-2">
                    <span className={`text-4xl font-black ${details.spam_score > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {details.spam_score}
                    </span>
                    <span className="ml-3 text-sm text-gray-600">Community Reports</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Status: <span className="font-semibold">{details.spam_status}</span></p>
                </div>

                <button
                  onClick={handleToggleSpam}
                  className={`px-6 py-3 font-bold rounded-lg shadow-md transition-all transform hover:scale-105
                    ${details.user_voted
                      ? 'bg-gray-300 text-gray-800 hover:bg-gray-400'
                      : 'bg-red-600 text-white hover:bg-red-700'
                    }`}
                >
                  {details.user_voted ? '🚫 Unmark as Spam' : '🚩 Mark as Spam'}
                </button>
              </div>

              {msg && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg">
                  {msg}
                </div>
              )}
            </div>

            {/* Contact Information Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Email Card */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-4">Email Address</h3>
                <div className="flex items-center gap-3">
                  {details.email ? (
                    <>
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{details.email}</p>
                        <p className="text-xs text-gray-500">Email address</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">🔒 Hidden</p>
                        <p className="text-xs text-gray-500">Not in your contacts</p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Phone Card */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-4">Phone Number</h3>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 font-mono">{details.phone_number}</p>
                    <p className="text-xs text-gray-500">Primary contact</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Card */}
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg shadow-lg p-6 text-white">
              <h3 className="text-lg font-bold mb-4">Contact Statistics</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-2xl font-bold">{details.spam_score}</p>
                  <p className="text-xs text-gray-300 mt-1">Spam Reports</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {details.spam_score > 0 ? '⚠️' : '✓'}
                  </p>
                  <p className="text-xs text-gray-300 mt-1">Safety Status</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {details.user_voted ? '✓' : '-'}
                  </p>
                  <p className="text-xs text-gray-300 mt-1">Your Vote</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
      
      {/* Profile Slider */}
      <ProfileSlider
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={currentUser}
        onUpdate={(updatedUser) => {
          localStorage.setItem('user', JSON.stringify(updatedUser));
          window.location.reload();
        }}
      />
    </div>
  );
};

export default PersonDetails;