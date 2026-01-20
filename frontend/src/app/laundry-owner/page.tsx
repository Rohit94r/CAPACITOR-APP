'use client';

import { useState, useEffect } from 'react';
import { servicesAPI } from '@/lib/supabaseAPI';

// TypeScript interfaces for better type safety
interface LaundryService {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  available: boolean;
  service_type: string;
  owner_id: string;
  created_at: string;
}

interface LaundryFormData {
  name: string;
  description: string;
  price: string;
  category: string;
  available: boolean;
  serviceType: string;
}

export default function LaundryOwnerDashboard() {
  const [activeTab, setActiveTab] = useState('add-service');
  const [services, setServices] = useState<LaundryService[]>([]);
  const [loading, setLoading] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [editingService, setEditingService] = useState<LaundryService | null>(null);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState<LaundryFormData>({
    name: '',
    description: '',
    price: '',
    category: 'wash',
    available: true,
    serviceType: 'laundry',
  });

  // Extract form reset logic to avoid duplication
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'wash',
      available: true,
      serviceType: 'laundry',
    });
  };

  useEffect(() => {
    if (activeTab === 'manage-services') {
      fetchServices();
    }
  }, [activeTab]);

  const fetchServices = async () => {
    setServicesLoading(true);
    try {
      const response = await servicesAPI.getServicesByOwnerAndType('laundry');
      setServices(response.data.data);
    } catch (error) {
      setMessage('Failed to load services. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setServicesLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const itemData = {
        ...formData,
        price: parseFloat(formData.price),
      };

      if (editingService) {
        await servicesAPI.updateService(editingService.id, {
          name: itemData.name,
          description: itemData.description,
          price: itemData.price,
          category: itemData.category,
          available: itemData.available
        });
        setMessage('Laundry service updated successfully!');
        setEditingService(null);
      } else {
        await servicesAPI.createService({
          ...itemData,
          service_type: 'laundry',
        });
        setMessage('Laundry service added successfully!');
      }
      
      resetForm();
      
      // Refresh services if on manage tab
      if (activeTab === 'manage-services') {
        fetchServices();
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to save laundry service';
      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (service: LaundryService) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      description: service.description || '',
      price: service.price.toString(),
      category: service.category || 'wash',
      available: service.available,
      serviceType: 'laundry',
    });
    setActiveTab('add-service');
  };

  const handleToggleAvailability = async (serviceId: string, currentStatus: boolean) => {
    try {
      await servicesAPI.updateService(serviceId, { available: !currentStatus });
      fetchServices();
    } catch (error) {
      setMessage('Failed to update service availability.');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleDelete = async (serviceId: string) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await servicesAPI.deleteService(serviceId);
        await fetchServices();
        setMessage('Service deleted successfully!');
        setTimeout(() => setMessage(''), 3000);
      } catch (error: any) {
        setMessage(`Failed to delete service: ${error.message || 'Unknown error'}`);
        setTimeout(() => setMessage(''), 5000);
      }
    }
  };

  const cancelEdit = () => {
    setEditingService(null);
    resetForm();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Dashboard Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">Laundry Service Dashboard</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Dashboard Tabs */}
        <div className="bg-white border-b border-gray-200">
          <div className="px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-4">
              <button
                onClick={() => setActiveTab('add-service')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  activeTab === 'add-service'
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Add Laundry Service
              </button>
              <button
                onClick={() => setActiveTab('manage-services')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  activeTab === 'manage-services'
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Manage Services
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  activeTab === 'orders'
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Orders
              </button>
            </nav>
          </div>
        </div>

        <div className="py-6">
          {/* Add Service Tab */}
          {activeTab === 'add-service' && (
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">
                  {editingService ? 'Edit Laundry Service' : 'Add New Laundry Service'}
                </h2>
                {editingService && (
                  <button
                    onClick={cancelEdit}
                    className="mt-2 text-sm text-gray-600 hover:text-gray-800"
                  >
                    ← Back to Add New Service
                  </button>
                )}
              </div>
              <div className="p-6">
                {message && (
                  <div className={`mb-4 p-4 rounded-md ${
                    message.includes('successfully') 
                      ? 'bg-green-50 text-green-800' 
                      : 'bg-red-50 text-red-800'
                  }`}>
                    {message}
                  </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                      Service Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      id="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                      placeholder="e.g., Shirt Wash"
                    />
                  </div>

                  <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                      Description
                    </label>
                    <textarea
                      name="description"
                      id="description"
                      rows={3}
                      value={formData.description}
                      onChange={handleInputChange}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                      placeholder="Describe the laundry service"
                    />
                  </div>

                  <div>
                    <label htmlFor="price" className="block text-sm font-medium text-gray-700">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      name="price"
                      id="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                      placeholder="e.g., 10"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                        Category
                      </label>
                      <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                      >
                        <option value="wash">Wash & Wear</option>
                        <option value="wash-iron">Wash & Iron</option>
                        <option value="dry-clean">Dry Clean</option>
                        <option value="iron-only">Iron Only</option>
                      </select>
                    </div>

                    <div className="flex items-center h-10">
                      <input
                        id="available"
                        name="available"
                        type="checkbox"
                        checked={formData.available}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-primary-500 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <label htmlFor="available" className="ml-2 block text-sm text-gray-900">
                        Available Today
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={loading}
                      className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-500 hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                    >
                      {loading ? (editingService ? 'Updating...' : 'Adding...') : (editingService ? 'Update Service' : 'Add Laundry Service')}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Manage Services Tab */}
          {activeTab === 'manage-services' && (
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Manage Laundry Services</h2>
              </div>
              <div className="p-6">
                {message && (
                  <div className={`mb-4 p-4 rounded-md ${
                    message.includes('successfully') 
                      ? 'bg-green-50 text-green-800' 
                      : 'bg-red-50 text-red-800'
                  }`}>
                    {message}
                  </div>
                )}
                {servicesLoading ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>
                    <p className="mt-2 text-gray-500">Loading services...</p>
                  </div>
                ) : services.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No laundry services found. Add your first service!</p>
                ) : (
                  <div className="grid gap-4">
                    {services.map((service) => (
                      <div key={service.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
                            <p className="text-gray-600 mt-1">{service.description}</p>
                            <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                              <span>₹{service.price}</span>
                              <span className="capitalize">{service.category?.replace('-', ' ')}</span>
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                service.available 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {service.available ? 'Available' : 'Disabled'}
                              </span>
                            </div>
                          </div>
                          <div className="flex space-x-2 ml-4">
                            <button
                              onClick={() => handleEdit(service)}
                              className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleToggleAvailability(service.id, service.available)}
                              className={`px-3 py-1 text-sm rounded ${
                                service.available
                                  ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                  : 'bg-green-100 text-green-700 hover:bg-green-200'
                              }`}
                            >
                              {service.available ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              onClick={() => handleDelete(service.id)}
                              className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Recent Laundry Orders</h2>
              </div>
              <div className="p-6">
                <p className="text-gray-500">View and manage laundry orders here. (Functionality to be implemented)</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
