import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import Navbar from '../components/Navbar';

const EditContact = () => {
  const { id } = useParams(); // Get contact ID from URL
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', phone_number: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch the specific contact details first
  useEffect(() => {
    // Ideally, you'd have a 'get single contact' API, but for now 
    // we can filter from the main list or pass state. 
    // To keep it robust, let's fetch all and find the one we need, 
    // or you can add a GET /contacts/<id> endpoint in backend.
    // Here is a simple workaround using the existing GET /contacts:
    const fetchContact = async () => {
        try {
            const res = await api.get('/contacts');
            const contact = res.data.find(c => c.id === parseInt(id));
            if (contact) {
                setFormData({ name: contact.name, phone_number: contact.phone_number });
            } else {
                setError("Contact not found");
            }
        } catch (err) {
            setError("Failed to load data");
        } finally {
            setLoading(false);
        }
    };
    fetchContact();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/contacts/${id}`, formData);
      navigate('/dashboard');
    } catch (err) {
      setError('Failed to update contact');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-6">Edit Contact</h2>
          {error && <div className="text-red-600 mb-4">{error}</div>}
          
          {!loading && (
              <form onSubmit={handleSubmit}>
                <input 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2 border rounded mb-4"
                  placeholder="Name"
                />
                <input 
                  value={formData.phone_number}
                  onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                  className="w-full px-4 py-2 border rounded mb-6"
                  placeholder="Phone"
                />
                <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
                  Update Contact
                </button>
              </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditContact;