import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';


const Dashboard = () => {
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState('name');
  const [contacts, setContacts] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
 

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
    e.stopPropagation(); // Prevent triggering the card click
    if(!window.confirm("Are you sure you want to delete this contact?")) return;

    try {
        await api.delete(`/contacts/${id}`);
        // Refresh list locally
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

  // Helper to render Spam Likelihood color
  const getSpamColor = (count) => {
    if (count === 0) return 'text-green-600 bg-green-100';
    if (count < 5) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* --- SEARCH SECTION --- */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Global Search</h2>
          <div className="flex gap-4">
            <select 
              value={searchType} 
              onChange={(e) => setSearchType(e.target.value)}
              className="p-2 border rounded bg-gray-50"
            >
              <option value="name">Search by Name</option>
              <option value="phone">Search by Phone</option>
            </select>
            <input 
              type="text" 
              placeholder="Start typing to search..." 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Search Results List */}
          {query && (
            <div className="mt-4 border-t pt-4">
               <h3 className="text-sm font-semibold text-gray-500 mb-2">Search Results</h3>
               {loading ? <p>Loading...</p> : (
                 <div className="space-y-2">
                   {results.map((item, idx) => (
                     <div 
                        key={idx} 
                        onClick={() => navigate(`/person/${item.phone_number}`)}
                        className="flex justify-between items-center p-3 hover:bg-blue-50 cursor-pointer rounded border border-gray-100 transition"
                     >
                       <div>
                         <p className="font-bold text-gray-800">{item.name}</p>
                         <p className="text-sm text-gray-500">{item.phone_number}</p>
                       </div>
                       <span className={`px-2 py-1 text-xs font-bold rounded ${getSpamColor(item.spam_likelihood)}`}>
                         {item.spam_likelihood > 0 ? `${item.spam_likelihood} Reports` : 'Safe'}
                       </span>
                     </div>
                   ))}
                   {results.length === 0 && !loading && <p className="text-gray-400">No results found.</p>}
                 </div>
               )}
            </div>
          )}
        </div>

        {/* --- PERSONAL CONTACTS SECTION --- */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">My Contacts</h2>
            <button 
              onClick={() => navigate('/add-contact')} // You can create a simple form page for this
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
            >
              + Add New
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  {contacts.map((c) => (
    <div 
      key={c.id} 
      onClick={() => navigate(`/person/${c.phone_number}`)} // 1. Card Click Action
      className="p-4 border rounded flex justify-between items-center bg-white hover:shadow-md cursor-pointer transition"
    >
      <div>
        <p className="font-semibold text-gray-800">{c.name}</p>
        <p className="text-sm text-gray-500">{c.phone_number}</p>
      </div>
      
      {/* Action Buttons */}
      <div className="flex gap-2">
        <button 
          onClick={(e) => {
            e.stopPropagation(); // Stop card click
            navigate(`/edit-contact/${c.id}`);
          }}
          className="px-3 py-1 text-sm bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200"
        >
          Edit
        </button>
        <button 
          onClick={(e) => handleDelete(c.id, e)}
          className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
        >
          Delete
        </button>
      </div>
    </div>
  ))}
  {contacts.length === 0 && <p className="text-gray-400">No personal contacts yet.</p>}
</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;