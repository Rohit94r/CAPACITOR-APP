'use client';

import { useState, useEffect } from 'react';
import { servicesAPI, authAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function LaundryAdminPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [editingService, setEditingService] = useState<any>(null);

  const [newService, setNewService] = useState({
    name: '',
    description: '',
    price: '',
    phone: '',
    address: '',
    location_url: '',
    pricing_details: '',
    time_morning: false,
    time_afternoon: false,
    time_evening: false,
    start_time: '',
    end_time: '',
    imageFiles: [] as File[],
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await authAPI.getProfile();
      const email = res?.data?.user?.email;
      if (email === 'rjdhav67@gmail.com') {
        setAuthorized(true);
        loadServices();
      } else {
        router.push('/');
      }
    } catch (_) {
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const loadServices = async () => {
    try {
      const res = await servicesAPI.getServicesByType('laundry');
      setServices(res.data.data || []);
    } catch (error) {
      console.error('Error loading laundry services:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    try {
      let pricingDetails = null;
      if (newService.pricing_details.trim()) {
        pricingDetails = JSON.parse(newService.pricing_details);
      }

      let imageUrls: string[] = editingService?.images || [];
      if (newService.imageFiles.length > 0) {
        for (const file of newService.imageFiles) {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('bucket', 'laundry-images');
          
          const uploadRes = await fetch('/api/admin/upload-image', {
            method: 'POST',
            body: formData,
          });
          
          if (uploadRes.ok) {
            const uploadData = await uploadRes.json();
            imageUrls.push(uploadData.url);
          }
        }
      }

      const serviceData = {
        name: newService.name,
        description: newService.description,
        price: parseFloat(newService.price),
        service_type: 'laundry',
        phone: newService.phone,
        address: newService.address,
        location_url: newService.location_url,
        pricing_details: pricingDetails,
        time_morning: newService.time_morning,
        time_afternoon: newService.time_afternoon,
        time_evening: newService.time_evening,
        start_time: newService.start_time,
        end_time: newService.end_time,
        image_url: imageUrls[0] || null,
        images: imageUrls,
      };

      if (editingService) {
        await servicesAPI.updateService(editingService.id, serviceData);
        setMessage('Laundry service updated successfully!');
        setEditingService(null);
      } else {
        await servicesAPI.createService(serviceData);
        setMessage('Laundry service added successfully!');
      }

      setNewService({
        name: '', description: '', price: '', phone: '', address: '', location_url: '',
        pricing_details: '', time_morning: false, time_afternoon: false, time_evening: false,
        start_time: '', end_time: '', imageFiles: []
      });
      loadServices();
    } catch (error: any) {
      setMessage(error?.message || 'Failed to save laundry service');
    }
  };

  const startEdit = (service: any) => {
    setEditingService(service);
    setNewService({
      name: service.name || '',
      description: service.description || '',
      price: service.price?.toString() || '',
      phone: service.phone || '',
      address: service.address || '',
      location_url: service.location_url || '',
      pricing_details: service.pricing_details ? JSON.stringify(service.pricing_details, null, 2) : '',
      time_morning: service.time_morning || false,
      time_afternoon: service.time_afternoon || false,
      time_evening: service.time_evening || false,
      start_time: service.start_time || '',
      end_time: service.end_time || '',
      imageFiles: [],
    });
  };

  const deleteService = async (id: string) => {
    if (!confirm('Are you sure you want to delete this laundry service?')) return;
    try {
      await servicesAPI.deleteService(id);
      setMessage('Laundry service deleted successfully!');
      loadServices();
    } catch (error: any) {
      setMessage(error?.message || 'Failed to delete service');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">🧺 Laundry Services Management</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Laundry Services</h2>
              {message && (
                <div className={`mb-4 p-3 rounded-md ${message.includes('successfully') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                  {message}
                </div>
              )}
              
              <div className="space-y-4">
                {services.map((service) => (
                  <div key={service.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-lg">{service.name}</h3>
                        <p className="text-gray-600">₹{service.price} · {service.description}</p>
                        {service.phone && (
                          <div className="text-blue-600 mt-1">
                            📞 <a href={`tel:${service.phone}`} className="hover:underline">{service.phone}</a>
                          </div>
                        )}
                        {service.address && <p className="text-gray-500 text-sm">📍 {service.address}</p>}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(service)}
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteService(service.id)}
                          className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              {editingService ? 'Edit Service' : 'Add New Service'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Service Name"
                value={newService.name}
                onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                className="w-full border rounded-md px-3 py-2"
                required
              />
              
              <textarea
                placeholder="Description"
                value={newService.description}
                onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                className="w-full border rounded-md px-3 py-2"
                rows={3}
              />
              
              <input
                type="number"
                placeholder="Base Price (₹)"
                value={newService.price}
                onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                className="w-full border rounded-md px-3 py-2"
                required
              />
              
              <input
                type="tel"
                placeholder="Phone Number"
                value={newService.phone}
                onChange={(e) => setNewService({ ...newService, phone: e.target.value })}
                className="w-full border rounded-md px-3 py-2"
                pattern="[0-9]{10}"
              />
              
              <input
                type="text"
                placeholder="Address"
                value={newService.address}
                onChange={(e) => setNewService({ ...newService, address: e.target.value })}
                className="w-full border rounded-md px-3 py-2"
              />
              
              <input
                type="url"
                placeholder="Location URL (Google Maps)"
                value={newService.location_url}
                onChange={(e) => setNewService({ ...newService, location_url: e.target.value })}
                className="w-full border rounded-md px-3 py-2"
              />

              <div className="border rounded-md p-3">
                <label className="block text-sm font-medium mb-2">Time Availability</label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newService.time_morning}
                      onChange={(e) => setNewService({ ...newService, time_morning: e.target.checked })}
                      className="mr-2"
                    />
                    Morning (6 AM - 12 PM)
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newService.time_afternoon}
                      onChange={(e) => setNewService({ ...newService, time_afternoon: e.target.checked })}
                      className="mr-2"
                    />
                    Afternoon (12 PM - 6 PM)
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newService.time_evening}
                      onChange={(e) => setNewService({ ...newService, time_evening: e.target.checked })}
                      className="mr-2"
                    />
                    Evening (6 PM - 10 PM)
                  </label>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <input
                    type="time"
                    placeholder="Start Time"
                    value={newService.start_time}
                    onChange={(e) => setNewService({ ...newService, start_time: e.target.value })}
                    className="border rounded-md px-3 py-2"
                  />
                  <input
                    type="time"
                    placeholder="End Time"
                    value={newService.end_time}
                    onChange={(e) => setNewService({ ...newService, end_time: e.target.value })}
                    className="border rounded-md px-3 py-2"
                  />
                </div>
              </div>

              <div className="border-2 border-dashed rounded-lg p-3">
                <label className="block text-sm font-medium mb-2">Service Photos</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setNewService({ ...newService, imageFiles: Array.from(e.target.files || []) })}
                  className="w-full"
                />
              </div>

              <textarea
                placeholder='Pricing Details JSON: [{"item": "Per KG", "price": 50}]'
                value={newService.pricing_details}
                onChange={(e) => setNewService({ ...newService, pricing_details: e.target.value })}
                className="w-full border rounded-md px-3 py-2 font-mono text-sm"
                rows={3}
              />

              <div className="flex gap-3">
                {editingService && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingService(null);
                      setNewService({
                        name: '', description: '', price: '', phone: '', address: '', location_url: '',
                        pricing_details: '', time_morning: false, time_afternoon: false, time_evening: false,
                        start_time: '', end_time: '', imageFiles: []
                      });
                    }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 bg-primary-600 text-white py-2 rounded-md font-semibold hover:bg-primary-700"
                >
                  {editingService ? 'Update Service' : 'Add Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}