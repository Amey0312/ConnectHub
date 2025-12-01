import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Navbar from '../components/Navbar';

const PersonDetails = () => {
  const { phone } = useParams();
  const navigate = useNavigate();
  const [details, setDetails] = useState(null);
  const [msg, setMsg] = useState('');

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
      
      // Update local state immediately with the new score from backend algorithm
      setDetails(prev => ({
        ...prev,
        user_voted: res.data.action === 'marked', // True if marked, False if unmarked
        spam_score: res.data.new_stats.score,
        spam_status: res.data.new_stats.status
      }));
      
      setMsg(res.data.message);
    } catch (err) {
      setMsg('Failed to update spam status');
    }
  };

  if (!details) return <div className="p-8 text-center">Loading Profile...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <div className="bg-white w-full max-w-lg p-8 rounded-lg shadow-lg">
          
          <button onClick={() => navigate(-1)} className="text-gray-500 mb-6 hover:underline">
            &larr; Back to Search
          </button>

          {/* Profile Header */}
          <div className="text-center mb-8 border-b pb-6">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold text-blue-600">
              {details.name ? details.name[0].toUpperCase() : '#'}
            </div>
            <h1 className="text-3xl font-bold text-gray-900">{details.name || "Unknown Caller"}</h1>
            <p className="text-xl text-gray-600 mt-2 font-mono">{details.phone_number}</p>
          </div>

          {/* SPAM ALGORITHM VISUALIZATION */}
          <div className={`p-6 rounded-lg border-2 mb-6 flex justify-between items-center transition-colors
              ${details.spam_score > 0 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
              
              <div>
                <span className="text-xs font-bold uppercase tracking-wide opacity-70">
                    Global Spam Score
                </span>
                <div className="flex items-baseline mt-1">
                    <span className={`text-2xl font-black ${details.spam_score > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {details.spam_score}
                    </span>
                    <span className="ml-2 text-sm text-gray-600">Community Reports</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Status: {details.spam_status}</p>
              </div>

              {/* VOTING BUTTON */}
              <button 
                onClick={handleToggleSpam}
                className={`px-4 py-2 font-bold rounded shadow-sm transition-all transform active:scale-95
                  ${details.user_voted 
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' // State: Already Voted (Click to Undo)
                    : 'bg-red-600 text-white hover:bg-red-700'     // State: Not Voted (Click to Report)
                  }`}
              >
                {details.user_voted ? '🚫 Unmark as Spam' : '🚩 Mark as Spam'}
              </button>
          </div>

          {/* Email Privacy Section */}
          <div className="p-4 bg-gray-50 rounded border border-gray-200">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Email Address</span>
            <p className="font-medium text-gray-800 mt-1">
              {details.email ? (
                  details.email
              ) : (
                  <span className="italic text-gray-400 flex items-center gap-2">
                    🔒 Hidden <span className="text-xs">(Not in your contacts)</span>
                  </span>
              )}
            </p>
          </div>

          {msg && <div className="mt-6 text-center text-sm p-2 bg-blue-50 text-blue-700 rounded animate-pulse">{msg}</div>}
          
        </div>
      </div>
    </div>
  );
};

export default PersonDetails;