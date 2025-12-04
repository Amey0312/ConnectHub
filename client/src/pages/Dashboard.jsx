import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import ProfileSlider from '../components/ProfileSlider';
import EditContact from './EditContact'; 
import { useNavigate } from 'react-router-dom';


const Dashboard = () => {
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState('name');
  const [contacts, setContacts] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  // State for Profile Slider
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  // State for Edit Contact Slider
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);

  // Safe user parsing with fallback
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || { name: 'User' };
    } catch {
      return { name: 'User' };
    }
  });

  // Load personal contacts on mount
  useEffect(() => {
    fetchContacts();
  }, []);

  // Debounce search to avoid too many API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length > 0) handleSearch();
      else setResults([]);
    }, 500);
    return () => clearTimeout(timer);
  }, [query, searchType]);

  const fetchContacts = async () => {
    try {
      const res = await api.get('/contacts');
      setContacts(res.data);
    } catch (err) {
      console.error("Failed to load contacts");
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if(!window.confirm("Are you sure you want to delete this contact?")) return;

    try {
        await api.delete(`/contacts/${id}`);
        // Optimistic UI update
        setContacts(contacts.filter(c => c.id !== id));
    } catch (err) {
        alert("Failed to delete contact");
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/search?query=${query}&type=${searchType}`);
      setResults(res.data);
    } catch (err) {
      console.error("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (contact, e) => {
    e.stopPropagation();
    setEditingContact(contact);
    setIsEditOpen(true);
  };

  // Helper to get Color
  const getSpamColor = (count) => {
    if (count === 0) return 'text-green-700 bg-green-100 border-green-200';
    if (count < 5) return 'text-yellow-700 bg-yellow-100 border-yellow-200';
    return 'text-red-700 bg-red-100 border-red-200';
  };

  const getSpamLabel = (contact) => {
    if (contact.spam_status) return contact.spam_status;
    
    // Otherwise, derive it from the score
    const score = contact.spam_score || 0;
    if (score === 0) return 'Safe';
    if (score < 5) return 'Warning';
    return 'Spam';
  };

  const totalContacts = contacts.length;

  return (
    <div className="flex min-h-screen bg-gray-100 relative">
      <Sidebar onProfileClick={() => setIsProfileOpen(true)} />
      
      <div className="flex-1 flex flex-col ml-20 transition-all duration-300">
        
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <h1 className="text-2xl font-bold text-gray-900">Hello, {currentUser?.name || 'User'} </h1>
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
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-6 overflow-y-auto">
          {/* Contact Portfolio / Stats Section */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Contact Portfolio</h2>
            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-3xl font-bold text-gray-900">{totalContacts}</p>
                <p className="text-sm text-gray-500 mt-1">Total Contacts</p>
              </div>
              <div className="flex gap-2">
                {['1H', '24H', '1W', '1M', '1Y', 'ALL'].map((period) => (
                  <button
                    key={period}
                    className={`px-3 py-1 text-sm rounded ${
                      period === 'ALL' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-48 bg-gradient-to-t from-blue-50 to-transparent rounded-lg flex items-end justify-center">
              <div className="text-gray-400 text-sm mb-4">Contact Growth Chart</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Global Search Section */}
            <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-gray-900">Global Directory Search</h2>
                <div className="flex gap-2">
                  <select
                    value={searchType}
                    onChange={(e) => setSearchType(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="name">Name</option>
                    <option value="phone">Phone</option>
                  </select>
                </div>
              </div>
              
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Search by name or phone..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {query && (
                <div className="border-t pt-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-500">Search Results</h3>
                    {loading && <span className="text-xs text-gray-400">Loading...</span>}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-xs font-semibold text-gray-500 uppercase border-b">
                          <th className="pb-3">Name</th>
                          <th className="pb-3">Phone</th>
                          <th className="pb-3">Status</th>
                          <th className="pb-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading ? (
                          <tr>
                            <td colSpan="4" className="py-8 text-center text-gray-400">Loading...</td>
                          </tr>
                        ) : results.length > 0 ? (
                          results.map((item, idx) => (
                            <tr
                              key={idx}
                              onClick={() => navigate(`/person/${item.phone_number}`)}
                              className="border-b hover:bg-gray-50 cursor-pointer transition"
                            >
                              <td className="py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center font-semibold text-blue-700">
                                    {item.name[0].toUpperCase()}
                                  </div>
                                  <span className="font-medium text-gray-900">{item.name}</span>
                                </div>
                              </td>
                              <td className="py-4 text-gray-600">{item.phone_number}</td>
                              <td className="py-4">
                                <span className={`px-2 py-1 text-xs font-semibold rounded ${getSpamColor(item.spam_likelihood || 0)}`}>
                                  {item.spam_likelihood > 0 ? `${item.spam_likelihood} Reports` : 'Safe'}
                                </span>
                              </td>
                              <td className="py-4">
                                <button className="text-gray-400 hover:text-blue-600">
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                  </svg>
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="4" className="py-8 text-center text-gray-400">No results found</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Recent Contacts Cards - UPDATED SECTION */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-gray-900">Recent Contacts</h2>
              {contacts.slice(0, 1).map((contact, idx) => {
                const colors = [
                  { bg: 'bg-purple-50', border: 'border-purple-100' },
                  { bg: 'bg-green-50', border: 'border-green-100' },
                  { bg: 'bg-yellow-50', border: 'border-yellow-100' },
                ];
                const color = colors[idx % colors.length];
                
                return (
                  <div
                    key={contact.id}
                    onClick={() => navigate(`/person/${contact.phone_number}`)}
                    className={`${color.bg} ${color.border} border-2 rounded-lg p-4 cursor-pointer hover:shadow-md transition`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <p className="font-bold text-gray-900">{contact.name.split(' ')[0]}</p>
                        <p className="text-sm text-gray-600">{contact.phone_number}</p>
                      </div>
                      <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center font-bold text-gray-700 shadow-sm">
                        {contact.name[0].toUpperCase()}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-gray-500">Personal Contact</span>
                      
                      {/* UPDATED: Status Pill now uses getSpamLabel to ensure text always shows */}
                      <span className={`px-2 py-1 text-xs font-semibold rounded border ${getSpamColor(contact.spam_score || 0)}`}>
                        {getSpamLabel(contact)}
                      </span>
                    </div>
                  </div>
                );
              })}
              {contacts.length === 0 && (
                <div className="text-center text-gray-400 py-8 bg-gray-50 rounded-lg">
                  <p>No recent contacts</p>
                </div>
              )}
            </div>
          </div>

          {/* Personal Contacts Section */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-900">My Contacts</h2>
              <button
                onClick={() => navigate('/add-contact')}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
              >
                + Add New
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  onClick={() => navigate(`/person/${c.phone_number}`)}
                  className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md cursor-pointer transition"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center font-semibold text-blue-700">
                        {c.name[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{c.name}</p>
                        <p className="text-sm text-gray-500">{c.phone_number}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={(e) => handleEditClick(c, e)}
                      className="px-3 py-1 text-xs bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200"
                    >
                      Edit
                    </button>
                    <button
                      onClick={(e) => handleDelete(c.id, e)}
                      className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {contacts.length === 0 && (
                <div className="col-span-full text-center text-gray-400 py-12">
                  <p>No personal contacts yet. Add your first contact!</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      
      <ProfileSlider
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={currentUser}
        onUpdate={(updatedUser) => {
          localStorage.setItem('user', JSON.stringify(updatedUser));
          setCurrentUser(updatedUser);
          window.location.reload();
        }}
      />

      <EditContact
        isOpen={isEditOpen}
        onClose={() => {
            setIsEditOpen(false);
            setEditingContact(null);
        }}
        contact={editingContact}
        onUpdate={() => {
            fetchContacts();
        }}
      />
    </div>
  );
};

export default Dashboard;