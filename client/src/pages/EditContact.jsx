import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const EditContact = ({ isOpen, onClose, contact, onUpdate }) => {
  const [formData, setFormData] = useState({ name: '', phone_number: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Update form data when the contact prop changes
  useEffect(() => {
    if (contact) {
      setFormData({ name: contact.name, phone_number: contact.phone_number });
      setError(''); // Clear errors when switching contacts
    }
  }, [contact]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.put(`/contacts/${contact.id}`, formData);
      onUpdate(); // Notify parent to refresh the contact list
      onClose();  // Close the slider
    } catch (err) {
      setError('Failed to update contact. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`fixed h-screen inset-0 z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-transparent bg-opacity-20 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
        onClick={onClose}
      ></div>
      
      {/* Slider Panel */}
      <div className="absolute right-0 h-full w-full max-w-md bg-white shadow-xl overflow-y-auto">
        <div className="p-8 h-full">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Edit Contact</h2>
                <button 
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 transition text-2xl"
                >
                    &times;
                </button>
            </div>

            {error && <div className="text-red-700 bg-red-100 p-3 rounded mb-4 text-sm">{error}</div>}
            
            <form onSubmit={handleSubmit} className=' flex flex-col justify-between'>
              <div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name</label>
                    <input 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                        placeholder="e.g. Alice Smith"
                        required
                    />
                </div>
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                    <input 
                        value={formData.phone_number}
                        onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                        placeholder="e.g. 555-0101"
                        required
                    />
                </div>
              </div>

                <div className="flex gap-3 ">
                    <button 
                        type="button" 
                        onClick={onClose}
                        className="flex-1 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition"
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        disabled={loading}
                        className={`flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition shadow-sm font-medium ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
      </div>
    </div>
  );
};

export default EditContact;