'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminAPI, servicesAPI, eventsAPI, authAPI, roomsAPI, roommatesAPI, laundryAPI } from '@/lib/api';
import { servicesData, getAllServices, getServicesByType } from '@/data/servicesData';

interface ServiceItem {
  id: string;
  name: string;
  description: string;
  price: number;
  service_type: 'canteen' | 'printing' | 'laundry' | 'mess';
  available: boolean;
  image?: string;
  owner_id: string;
  category?: string;
  created_at: string;
}

interface UserRow {
  id: string;
  email: string;
  name?: string;
  role?: string;
  is_verified?: boolean;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [adminId, setAdminId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'users' | 'services' | 'events' | 'rooms' | 'roommates' | 'laundry' | 'mess' | 'printing'>('services');
  const [serviceType, setServiceType] = useState<'canteen' | 'printing' | 'laundry' | 'mess'>('mess');
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [message, setMessage] = useState('');
  const [bulkImporting, setBulkImporting] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);

  const [newService, setNewService] = useState({
    name: '',
    description: '',
    price: '',
    category: 'veg',
    available: true,
    image_url: '',
    map_link: '',
    pricing_details: '',
    imageFiles: [] as File[],
    phone: '',
  });

  const [users, setUsers] = useState<UserRow[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    map_link: '',
    register_link: '',
    image_url: '',
    imageFile: null as File | null,
  });
  const [events, setEvents] = useState<any[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);

  // Rooms state
  const [newRoom, setNewRoom] = useState({
    title: '',
    description: '',
    rent: '',
    distance_km: '',
    amenities: '',
    contact: '',
    image_url: '',
    map_link: '',
    room_type: 'single' as 'single' | 'double' | 'triple' | 'shared',
    property_type: '1RK' as '1RK' | '1BHK' | '2BHK' | '3BHK',
    furnishing: 'semi-furnished' as 'unfurnished' | 'semi-furnished' | 'fully-furnished',
    available: true,
    imageFiles: [] as File[],
    gender_preference: 'any' as 'male' | 'female' | 'any',
  });
  const [rooms, setRooms] = useState<any[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [editingRoom, setEditingRoom] = useState<any>(null);

  // Roommates state
  const [newRoommate, setNewRoommate] = useState({
    name: '',
    gender: 'any' as 'male' | 'female' | 'any',
    budget: '',
    location: '',
    preferences: '',
    contact: '',
    image_url: '',
    available: true,
    imageFile: null as File | null,
  });
  const [roommates, setRoommates] = useState<any[]>([]);
  const [loadingRoommates, setLoadingRoommates] = useState(false);
  const [editingRoommate, setEditingRoommate] = useState<any>(null);
  const [newLaundry, setNewLaundry] = useState({
    name: '',
    description: '',
    price: '',
    phone: '',
    address: '',
    image_url: '',
    pricing_details: '',
    available: true,
    imageFiles: [] as File[],
    time_morning: false,
    time_afternoon: false,
    time_evening: false,
    start_time: '',
    end_time: '',
    location_url: '',
  });
  const [laundryShops, setLaundryShops] = useState<any[]>([]);
  const [loadingLaundry, setLoadingLaundry] = useState(false);
  const [editingLaundry, setEditingLaundry] = useState<any>(null);

  // Mess state
  const [newMess, setNewMess] = useState({
    name: '',
    description: '',
    price: '',
    phone: '',
    image_url: '',
    pricing_details: '',
    available: true,
    imageFiles: [] as File[],
  });
  const [messServices, setMessServices] = useState<any[]>([]);
  const [loadingMess, setLoadingMess] = useState(false);
  const [editingMess, setEditingMess] = useState<any>(null);

  // Printing state
  const [newPrinting, setNewPrinting] = useState({
    name: '',
    description: '',
    price: '',
    image_url: '',
    pricing_details: '',
    available: true,
    imageFiles: [] as File[],
  });
  const [printingServices, setPrintingServices] = useState<any[]>([]);
  const [loadingPrinting, setLoadingPrinting] = useState(false);
  const [editingPrinting, setEditingPrinting] = useState<any>(null);

  // Printing notices state
  const [notices, setNotices] = useState<any[]>([]);
  const [loadingNotices, setLoadingNotices] = useState(false);
  const [newNotice, setNewNotice] = useState({ title: '', content: '' });

  useEffect(() => {
    (async () => {
      try {
        const res = await authAPI.getProfile();
        const email = res?.data?.user?.email;
        if (email === 'rjdhav67@gmail.com') {
          setAuthorized(true);
          setAdminId(res?.data?.user?.id || '');
          loadServices();
          loadUsers();
          loadEvents();
          loadRooms();
          loadRoommates();
          loadLaundryShops();
          loadMessServices();
          loadPrintingServices();
          loadNotices();
        } else {
          setAuthorized(false);
          router.push('/');
        }
      } catch (_) {
        setAuthorized(false);
        router.push('/');
      } finally {
        setAuthChecking(false);
      }
    })();
  }, []);

  useEffect(() => {
    loadServices();
  }, [serviceType]);

  const loadServices = async () => {
    setLoadingServices(true);
    setMessage('');
    try {
      const res = await servicesAPI.getServicesByType(serviceType);
      const data = res.data.data || [];
      setServices(data as ServiceItem[]);
    } catch (e: any) {
      setMessage(e?.message || 'Failed to load services');
    } finally {
      setLoadingServices(false);
    }
  };

  const addService = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const priceNum = parseFloat(newService.price || '0');
      
      // Parse pricing details JSON
      let pricingDetails = null;
      if (newService.pricing_details.trim()) {
        try {
          pricingDetails = JSON.parse(newService.pricing_details);
        } catch {
          throw new Error('Invalid pricing details JSON format');
        }
      }
      
      // Handle multiple image uploads
      let imageUrls: string[] = [];
      if (newService.imageFiles.length > 0) {
        for (const file of newService.imageFiles) {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('bucket', 'service-images');
          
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
      
      const res = await fetch('/api/admin/add-service', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newService.name,
          description: newService.description,
          price: priceNum,
          category: newService.category,
          service_type: serviceType,
          available: newService.available,
          owner_id: adminId,
          image_url: imageUrls[0] || null,
          images: imageUrls,
          map_link: newService.map_link,
          pricing_details: pricingDetails,
          phone: newService.phone,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error || 'Failed to add service');
      }
      setMessage('Service added successfully!');
      setNewService({ name: '', description: '', price: '', category: 'veg', available: true, image_url: '', map_link: '', pricing_details: '', imageFiles: [], phone: '' });
      loadServices();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to add service');
    }
  };

  const editService = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const priceNum = parseFloat(newService.price || '0');
      
      let pricingDetails = null;
      if (newService.pricing_details.trim()) {
        pricingDetails = JSON.parse(newService.pricing_details);
      }
      
      let imageUrls: string[] = editingService?.images || [];
      if (newService.imageFiles.length > 0) {
        for (const file of newService.imageFiles) {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('bucket', 'service-images');
          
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
      
      await servicesAPI.updateService(editingService.id, {
        name: newService.name,
        description: newService.description,
        price: priceNum,
        category: newService.category,
        available: newService.available,
        image_url: imageUrls[0] || null,
        images: imageUrls,
        map_link: newService.map_link,
        pricing_details: pricingDetails,
        phone: newService.phone,
      });
      
      setMessage('Service updated successfully!');
      setEditingService(null);
      setNewService({ name: '', description: '', price: '', category: 'veg', available: true, image_url: '', map_link: '', pricing_details: '', imageFiles: [], phone: '' });
      await loadServices(); // Refetch data
    } catch (e: any) {
      setMessage(e?.message || 'Failed to update service');
    }
  };

  const startEditService = (service: any) => {
    setEditingService(service);
    setNewService({
      name: service.name || '',
      description: service.description || '',
      price: service.price?.toString() || '',
      category: service.category || 'veg',
      available: service.available !== false,
      image_url: service.image_url || '',
      map_link: service.map_link || '',
      pricing_details: service.pricing_details ? JSON.stringify(service.pricing_details, null, 2) : '',
      imageFiles: [],
      phone: service.phone || '',
    });
  };

  const cancelServiceEdit = () => {
    setEditingService(null);
    setNewService({ name: '', description: '', price: '', category: 'veg', available: true, image_url: '', map_link: '', pricing_details: '', imageFiles: [], phone: '' });
  };

  const toggleServiceAvailability = async (item: ServiceItem) => {
    try {
      await servicesAPI.updateService(item.id, { available: !item.available });
      setMessage(`Service ${item.available ? 'disabled' : 'enabled'} successfully!`);
      await loadServices();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to update service availability');
    }
  };

  const deleteService = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    try {
      await servicesAPI.deleteService(id);
      setMessage('Service deleted successfully!');
      await loadServices();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to delete service');
    }
  };

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await adminAPI.getUsers();
      setUsers(res.data.data || []);
    } catch (_) {
      // ignore
    } finally {
      setLoadingUsers(false);
    }
  };

  const deleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await adminAPI.deleteUser(id);
      setMessage('User deleted successfully!');
      loadUsers();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to delete user');
    }
  };

  const verifyUser = async (id: string, isVerified: boolean) => {
    try {
      await adminAPI.verifyStudent(id, isVerified);
      loadUsers();
    } catch (_) {
      // ignore
    }
  };

  const loadEvents = async () => {
    setLoadingEvents(true);
    try {
      const res = await eventsAPI.getEvents();
      setEvents(res.data.data || []);
    } catch (_) {
      // ignore
    } finally {
      setLoadingEvents(false);
    }
  };

  const loadRooms = async () => {
    setLoadingRooms(true);
    try {
      const res = await roomsAPI.getRoomsByOwner();
      setRooms(res.data.data || []);
    } catch (_) {
      // ignore
    } finally {
      setLoadingRooms(false);
    }
  };

  const loadRoommates = async () => {
    setLoadingRoommates(true);
    try {
      const res = await roommatesAPI.getRoommatesByOwner();
      setRoommates(res.data.data || []);
    } catch (_) {
      // ignore
    } finally {
      setLoadingRoommates(false);
    }
  };

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      // Validate registration link if provided
      if (newEvent.register_link && !isValidUrl(newEvent.register_link)) {
        throw new Error('Please enter a valid registration link URL');
      }
      
      // Handle image upload if file exists
      let imageUrl = newEvent.image_url;
      if (newEvent.imageFile) {
        const formData = new FormData();
        formData.append('file', newEvent.imageFile);
        formData.append('bucket', 'event-images');
        
        const uploadRes = await fetch('/api/admin/upload-image', {
          method: 'POST',
          body: formData,
        });
        
        if (!uploadRes.ok) {
          const uploadErr = await uploadRes.json().catch(() => ({}));
          throw new Error(uploadErr?.error || 'Failed to upload image');
        }
        
        const uploadData = await uploadRes.json();
        imageUrl = uploadData.url;
      }
      
      await eventsAPI.createEvent({
        title: newEvent.title,
        description: newEvent.description,
        date: newEvent.date,
        location: newEvent.location,
        map_link: newEvent.map_link,
        register_link: newEvent.register_link,
        image_url: imageUrl,
      });
      setMessage('Event added successfully!');
      setNewEvent({ title: '', description: '', date: '', location: '', map_link: '', register_link: '', image_url: '', imageFile: null });
      loadEvents();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to add event');
    }
  };

  const editEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      if (newEvent.register_link && !isValidUrl(newEvent.register_link)) {
        throw new Error('Please enter a valid registration link URL');
      }
      
      let imageUrl = newEvent.image_url;
      if (newEvent.imageFile) {
        const formData = new FormData();
        formData.append('file', newEvent.imageFile);
        formData.append('bucket', 'event-images');
        
        const uploadRes = await fetch('/api/admin/upload-image', {
          method: 'POST',
          body: formData,
        });
        
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          imageUrl = uploadData.url;
        }
      }
      
      await eventsAPI.updateEvent(editingEvent.id, {
        title: newEvent.title,
        description: newEvent.description,
        date: newEvent.date,
        location: newEvent.location,
        map_link: newEvent.map_link,
        register_link: newEvent.register_link,
        image_url: imageUrl,
      });
      
      setMessage('Event updated successfully!');
      setEditingEvent(null);
      setNewEvent({ title: '', description: '', date: '', location: '', map_link: '', register_link: '', image_url: '', imageFile: null });
      await loadEvents(); // Refetch data
    } catch (e: any) {
      setMessage(e?.message || 'Failed to update event');
    }
  };

  const startEditEvent = (event: any) => {
    setEditingEvent(event);
    setNewEvent({
      title: event.title || '',
      description: event.description || '',
      date: event.date || '',
      location: event.location || '',
      map_link: event.map_link || '',
      register_link: event.register_link || '',
      image_url: event.image_url || '',
      imageFile: null,
    });
  };

  const cancelEventEdit = () => {
    setEditingEvent(null);
    setNewEvent({ title: '', description: '', date: '', location: '', map_link: '', register_link: '', image_url: '', imageFile: null });
  };

  const deleteEvent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    try {
      await eventsAPI.deleteEvent(id);
      loadEvents();
    } catch (e) {
      // ignore
    }
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const editRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const rentNum = parseFloat(newRoom.rent || '0');
      const distanceNum = newRoom.distance_km ? parseFloat(newRoom.distance_km) : null;
      const amenitiesArray = newRoom.amenities.split(',').map(a => a.trim()).filter(a => a);

      let imageUrls: string[] = editingRoom?.images || [];
      if (newRoom.imageFiles.length > 0) {
        for (const file of newRoom.imageFiles) {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('bucket', 'room-images');
          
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

      await roomsAPI.updateRoom(editingRoom.id, {
        title: newRoom.title,
        description: newRoom.description,
        rent: rentNum,
        distance_km: distanceNum,
        amenities: amenitiesArray,
        contact: newRoom.contact,
        image_url: imageUrls[0] || null,
        images: imageUrls,
        map_link: newRoom.map_link,
        room_type: newRoom.room_type,
        property_type: newRoom.property_type,
        furnishing: newRoom.furnishing,
        available: newRoom.available,
        gender_preference: newRoom.gender_preference,
      });
      
      setMessage('Room updated successfully!');
      setEditingRoom(null);
      setNewRoom({ title: '', description: '', rent: '', distance_km: '', amenities: '', contact: '', image_url: '', map_link: '', room_type: 'single', property_type: '1RK', furnishing: 'semi-furnished', available: true, imageFiles: [], gender_preference: 'any' });
      await loadRooms(); // Refetch data
    } catch (e: any) {
      setMessage(e?.message || 'Failed to update room');
    }
  };

  const addRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const rentNum = parseFloat(newRoom.rent || '0');
      const distanceNum = newRoom.distance_km ? parseFloat(newRoom.distance_km) : null;
      const amenitiesArray = newRoom.amenities.split(',').map(a => a.trim()).filter(a => a);

      // Handle multiple image uploads
      let imageUrls: string[] = [];
      if (newRoom.imageFiles.length > 0) {
        for (const file of newRoom.imageFiles) {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('bucket', 'room-images');
          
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

      await fetch('/api/admin/add-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newRoom.title,
          description: newRoom.description,
          rent: rentNum,
          distance_km: distanceNum,
          amenities: amenitiesArray,
          contact: newRoom.contact,
          image_url: imageUrls[0] || null,
          images: imageUrls,
          map_link: newRoom.map_link,
          room_type: newRoom.room_type,
          property_type: newRoom.property_type,
          furnishing: newRoom.furnishing,
          available: newRoom.available,
          gender_preference: newRoom.gender_preference,
          owner_id: adminId,
        }),
      });
      setMessage('Room added successfully!');
      setNewRoom({ title: '', description: '', rent: '', distance_km: '', amenities: '', contact: '', image_url: '', map_link: '', room_type: 'single', property_type: '1RK', furnishing: 'semi-furnished', available: true, imageFiles: [], gender_preference: 'any' });
      loadRooms();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to add room');
    }
  };

  const toggleRoomAvailability = async (room: any) => {
    try {
      await roomsAPI.updateRoom(room.id, { available: !room.available });
      loadRooms();
    } catch (e) {
      // ignore
    }
  };

  const startEditRoom = (room: any) => {
    setEditingRoom(room);
    setNewRoom({
      title: room.title || '',
      description: room.description || '',
      rent: room.rent?.toString() || '',
      distance_km: room.distance_km?.toString() || '',
      amenities: Array.isArray(room.amenities) ? room.amenities.join(', ') : (room.amenities || ''),
      contact: room.contact || '',
      image_url: room.image_url || '',
      map_link: room.map_link || '',
      room_type: room.room_type || 'single',
      property_type: room.property_type || '1RK',
      furnishing: room.furnishing || 'semi-furnished',
      available: room.available !== false,
      imageFiles: [],
      gender_preference: room.gender_preference || 'any',
    });
  };

  const cancelEdit = () => {
    setEditingRoom(null);
    setNewRoom({ title: '', description: '', rent: '', distance_km: '', amenities: '', contact: '', image_url: '', map_link: '', room_type: 'single', property_type: '1RK', furnishing: 'semi-furnished', available: true, imageFiles: [], gender_preference: 'any' });
  };

  const deleteRoom = async (id: string) => {
    if (!confirm('Are you sure you want to delete this room?')) return;
    try {
      await roomsAPI.deleteRoom(id);
      loadRooms();
    } catch (e) {
      // ignore
    }
  };

  const removeRoomImage = async (room: any, imageIndex: number) => {
    try {
      const updatedImages = room.images?.filter((_: any, idx: number) => idx !== imageIndex) || [];
      await roomsAPI.updateRoom(room.id, {
        images: updatedImages,
        image_url: updatedImages[0] || null,
      });
      loadRooms();
    } catch (e) {
      console.error('Failed to remove image:', e);
    }
  };

  const addRoommate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const budgetNum = newRoommate.budget ? parseFloat(newRoommate.budget) : null;

      // Handle image upload if file exists
      let imageUrl = newRoommate.image_url;
      if (newRoommate.imageFile) {
        const formData = new FormData();
        formData.append('file', newRoommate.imageFile);
        formData.append('bucket', 'roommate-images');
        
        const uploadRes = await fetch('/api/admin/upload-image', {
          method: 'POST',
          body: formData,
        });
        
        if (!uploadRes.ok) {
          const uploadErr = await uploadRes.json().catch(() => ({}));
          throw new Error(uploadErr?.error || 'Failed to upload image');
        }
        
        const uploadData = await uploadRes.json();
        imageUrl = uploadData.url;
      }

      await fetch('/api/admin/add-roommate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newRoommate.name,
          gender: newRoommate.gender,
          budget: budgetNum,
          location: newRoommate.location,
          preferences: newRoommate.preferences,
          contact: newRoommate.contact,
          image_url: imageUrl,
          available: newRoommate.available,
          owner_id: adminId,
        }),
      });
      setMessage('Roommate listing added successfully!');
      setNewRoommate({ name: '', gender: 'any', budget: '', location: '', preferences: '', contact: '', image_url: '', available: true, imageFile: null });
      loadRoommates();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to add roommate');
    }
  };

  const editRoommate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const budgetNum = newRoommate.budget ? parseFloat(newRoommate.budget) : null;

      let imageUrl = newRoommate.image_url;
      if (newRoommate.imageFile) {
        const formData = new FormData();
        formData.append('file', newRoommate.imageFile);
        formData.append('bucket', 'roommate-images');
        
        const uploadRes = await fetch('/api/admin/upload-image', {
          method: 'POST',
          body: formData,
        });
        
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          imageUrl = uploadData.url;
        }
      }

      await roommatesAPI.updateRoommate(editingRoommate.id, {
        name: newRoommate.name,
        gender: newRoommate.gender,
        budget: budgetNum,
        location: newRoommate.location,
        preferences: newRoommate.preferences,
        contact: newRoommate.contact,
        image_url: imageUrl,
        available: newRoommate.available,
      });
      
      setMessage('Roommate listing updated successfully!');
      setEditingRoommate(null);
      setNewRoommate({ name: '', gender: 'any', budget: '', location: '', preferences: '', contact: '', image_url: '', available: true, imageFile: null });
      await loadRoommates();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to update roommate listing');
    }
  };

  const startEditRoommate = (roommate: any) => {
    setEditingRoommate(roommate);
    setNewRoommate({
      name: roommate.name || '',
      gender: roommate.gender || 'any',
      budget: roommate.budget?.toString() || '',
      location: roommate.location || '',
      preferences: roommate.preferences || '',
      contact: roommate.contact || '',
      image_url: roommate.image_url || '',
      available: roommate.available !== false,
      imageFile: null,
    });
  };

  const cancelRoommateEdit = () => {
    setEditingRoommate(null);
    setNewRoommate({ name: '', gender: 'any', budget: '', location: '', preferences: '', contact: '', image_url: '', available: true, imageFile: null });
  };

  const toggleRoommateAvailability = async (roommate: any) => {
    try {
      await roommatesAPI.updateRoommate(roommate.id, { available: !roommate.available });
      setMessage(`Roommate listing ${roommate.available ? 'disabled' : 'enabled'} successfully!`);
      await loadRoommates();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to update roommate availability');
    }
  };

  const deleteRoommate = async (id: string) => {
    if (!confirm('Are you sure you want to delete this roommate listing?')) return;
    try {
      await roommatesAPI.deleteRoommate(id);
      setMessage('Roommate listing deleted successfully!');
      await loadRoommates();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to delete roommate listing');
    }
  };

  const loadLaundryShops = async () => {
    setLoadingLaundry(true);
    try {
      const res = await servicesAPI.getServicesByType('laundry');
      setLaundryShops(res.data.data || []);
    } catch (_) {
      // ignore
    } finally {
      setLoadingLaundry(false);
    }
  };

  const addLaundryShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      let pricingDetails = null;
      if (newLaundry.pricing_details.trim()) {
        pricingDetails = JSON.parse(newLaundry.pricing_details);
      }

      let imageUrls: string[] = [];
      if (newLaundry.imageFiles.length > 0) {
        for (const file of newLaundry.imageFiles) {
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

      await servicesAPI.createService({
        name: newLaundry.name,
        description: newLaundry.description,
        price: parseFloat(newLaundry.price),
        service_type: 'laundry',
        image_url: imageUrls[0] || null,
        images: imageUrls,
        pricing_details: pricingDetails,
        phone: newLaundry.phone,
        address: newLaundry.address,
        location_url: newLaundry.location_url,
        time_morning: newLaundry.time_morning,
        time_afternoon: newLaundry.time_afternoon,
        time_evening: newLaundry.time_evening,
        start_time: newLaundry.start_time,
        end_time: newLaundry.end_time,
      });

      setMessage('Laundry shop added successfully!');
      setNewLaundry({ name: '', description: '', price: '', phone: '', address: '', image_url: '', pricing_details: '', available: true, imageFiles: [], time_morning: false, time_afternoon: false, time_evening: false, start_time: '', end_time: '', location_url: '' });
      loadLaundryShops();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to add laundry shop');
    }
  };

  const editLaundryShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      let pricingDetails = null;
      if (newLaundry.pricing_details.trim()) {
        pricingDetails = JSON.parse(newLaundry.pricing_details);
      }

      let imageUrls: string[] = editingLaundry?.images || [];
      if (newLaundry.imageFiles.length > 0) {
        for (const file of newLaundry.imageFiles) {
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

      await servicesAPI.updateService(editingLaundry.id, {
        name: newLaundry.name,
        description: newLaundry.description,
        price: parseFloat(newLaundry.price),
        image_url: imageUrls[0] || null,
        images: imageUrls,
        pricing_details: pricingDetails,
        phone: newLaundry.phone,
        address: newLaundry.address,
        location_url: newLaundry.location_url,
        time_morning: newLaundry.time_morning,
        time_afternoon: newLaundry.time_afternoon,
        time_evening: newLaundry.time_evening,
        start_time: newLaundry.start_time,
        end_time: newLaundry.end_time,
      });

      setMessage('Laundry shop updated successfully!');
      setEditingLaundry(null);
      setNewLaundry({ name: '', description: '', price: '', phone: '', address: '', image_url: '', pricing_details: '', available: true, imageFiles: [], time_morning: false, time_afternoon: false, time_evening: false, start_time: '', end_time: '', location_url: '' });
      await loadLaundryShops(); // Refetch data
    } catch (e: any) {
      setMessage(e?.message || 'Failed to update laundry shop');
    }
  };

  const startEditLaundry = (shop: any) => {
    setEditingLaundry(shop);
    setNewLaundry({
      name: shop.name || '',
      description: shop.description || '',
      price: shop.price?.toString() || '',
      phone: shop.phone || '',
      address: shop.address || '',
      image_url: shop.image_url || '',
      pricing_details: shop.pricing_details ? JSON.stringify(shop.pricing_details, null, 2) : '',
      available: shop.available !== false,
      imageFiles: [],
      time_morning: shop.time_morning || false,
      time_afternoon: shop.time_afternoon || false,
      time_evening: shop.time_evening || false,
      start_time: shop.start_time || '',
      end_time: shop.end_time || '',
      location_url: shop.location_url || '',
    });
  };

  const cancelLaundryEdit = () => {
    setEditingLaundry(null);
    setNewLaundry({ name: '', description: '', price: '', phone: '', address: '', image_url: '', pricing_details: '', available: true, imageFiles: [], time_morning: false, time_afternoon: false, time_evening: false, start_time: '', end_time: '', location_url: '' });
  };

  const deleteLaundryShop = async (id: string) => {
    if (!confirm('Are you sure you want to delete this laundry shop?')) return;
    try {
      await servicesAPI.deleteService(id);
      setMessage('Laundry shop deleted successfully!');
      await loadLaundryShops();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to delete laundry shop');
    }
  };

  const toggleLaundryAvailability = async (shop: any) => {
    try {
      await servicesAPI.updateService(shop.id, { available: !shop.available });
      setMessage(`Laundry shop ${shop.available ? 'disabled' : 'enabled'} successfully!`);
      await loadLaundryShops();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to update laundry shop availability');
    }
  };

  const loadMessServices = async () => {
    setLoadingMess(true);
    try {
      const res = await servicesAPI.getServicesByType('mess');
      setMessServices(res.data.data || []);
    } catch (_) {
      // ignore
    } finally {
      setLoadingMess(false);
    }
  };

  const addMessService = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      let pricingDetails = null;
      if (newMess.pricing_details.trim()) {
        pricingDetails = JSON.parse(newMess.pricing_details);
      }

      let imageUrls: string[] = [];
      if (newMess.imageFiles.length > 0) {
        for (const file of newMess.imageFiles) {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('bucket', 'mess-images');
          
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

      await servicesAPI.createService({
        name: newMess.name,
        description: newMess.description,
        price: parseFloat(newMess.price),
        service_type: 'mess',
        image_url: imageUrls[0] || null,
        images: imageUrls,
        pricing_details: pricingDetails,
        phone: newMess.phone,
      });

      setMessage('Mess service added successfully!');
      setNewMess({ name: '', description: '', price: '', phone: '', image_url: '', pricing_details: '', available: true, imageFiles: [] });
      loadMessServices();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to add mess service');
    }
  };

  const editMessService = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      let pricingDetails = null;
      if (newMess.pricing_details.trim()) {
        pricingDetails = JSON.parse(newMess.pricing_details);
      }

      let imageUrls: string[] = editingMess?.images || [];
      if (newMess.imageFiles.length > 0) {
        for (const file of newMess.imageFiles) {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('bucket', 'mess-images');
          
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

      await servicesAPI.updateService(editingMess.id, {
        name: newMess.name,
        description: newMess.description,
        price: parseFloat(newMess.price),
        image_url: imageUrls[0] || null,
        images: imageUrls,
        pricing_details: pricingDetails,
        phone: newMess.phone,
      });

      setMessage('Mess service updated successfully!');
      setEditingMess(null);
      setNewMess({ name: '', description: '', price: '', phone: '', image_url: '', pricing_details: '', available: true, imageFiles: [] });
      loadMessServices();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to update mess service');
    }
  };

  const startEditMess = (service: any) => {
    setEditingMess(service);
    setNewMess({
      name: service.name || '',
      description: service.description || '',
      price: service.price?.toString() || '',
      phone: service.phone || '',
      image_url: service.image_url || '',
      pricing_details: service.pricing_details ? JSON.stringify(service.pricing_details, null, 2) : '',
      available: service.available !== false,
      imageFiles: [],
    });
  };

  const cancelMessEdit = () => {
    setEditingMess(null);
    setNewMess({ name: '', description: '', price: '', phone: '', image_url: '', pricing_details: '', available: true, imageFiles: [] });
  };

  const deleteMessService = async (id: string) => {
    if (!confirm('Are you sure you want to delete this mess service?')) return;
    try {
      await servicesAPI.deleteService(id);
      setMessage('Mess service deleted successfully!');
      await loadMessServices();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to delete mess service');
    }
  };

  const toggleMessAvailability = async (service: any) => {
    try {
      await servicesAPI.updateService(service.id, { available: !service.available });
      setMessage(`Mess service ${service.available ? 'disabled' : 'enabled'} successfully!`);
      await loadMessServices();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to update mess service availability');
    }
  };

  const loadPrintingServices = async () => {
    setLoadingPrinting(true);
    try {
      const res = await servicesAPI.getServicesByType('printing');
      setPrintingServices(res.data.data || []);
    } catch (_) {
      // ignore
    } finally {
      setLoadingPrinting(false);
    }
  };

  const addPrintingService = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      let pricingDetails = null;
      if (newPrinting.pricing_details.trim()) {
        pricingDetails = JSON.parse(newPrinting.pricing_details);
      }

      let imageUrls: string[] = [];
      if (newPrinting.imageFiles.length > 0) {
        for (const file of newPrinting.imageFiles) {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('bucket', 'printing-images');
          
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

      await servicesAPI.createService({
        name: newPrinting.name,
        description: newPrinting.description,
        price: parseFloat(newPrinting.price),
        service_type: 'printing',
        image_url: imageUrls[0] || null,
        images: imageUrls,
        pricing_details: pricingDetails,
      });

      setMessage('Printing service added successfully!');
      setNewPrinting({ name: '', description: '', price: '', image_url: '', pricing_details: '', available: true, imageFiles: [] });
      loadPrintingServices();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to add printing service');
    }
  };

  const editPrintingService = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      let pricingDetails = null;
      if (newPrinting.pricing_details.trim()) {
        pricingDetails = JSON.parse(newPrinting.pricing_details);
      }

      let imageUrls: string[] = editingPrinting?.images || [];
      if (newPrinting.imageFiles.length > 0) {
        for (const file of newPrinting.imageFiles) {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('bucket', 'printing-images');
          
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

      await servicesAPI.updateService(editingPrinting.id, {
        name: newPrinting.name,
        description: newPrinting.description,
        price: parseFloat(newPrinting.price),
        image_url: imageUrls[0] || null,
        images: imageUrls,
        pricing_details: pricingDetails,
      });

      setMessage('Printing service updated successfully!');
      setEditingPrinting(null);
      setNewPrinting({ name: '', description: '', price: '', image_url: '', pricing_details: '', available: true, imageFiles: [] });
      loadPrintingServices();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to update printing service');
    }
  };

  const startEditPrinting = (service: any) => {
    setEditingPrinting(service);
    setNewPrinting({
      name: service.name || '',
      description: service.description || '',
      price: service.price?.toString() || '',
      image_url: service.image_url || '',
      pricing_details: service.pricing_details ? JSON.stringify(service.pricing_details, null, 2) : '',
      available: service.available !== false,
      imageFiles: [],
    });
  };

  const cancelPrintingEdit = () => {
    setEditingPrinting(null);
    setNewPrinting({ name: '', description: '', price: '', image_url: '', pricing_details: '', available: true, imageFiles: [] });
  };

  const deletePrintingService = async (id: string) => {
    if (!confirm('Are you sure you want to delete this printing service?')) return;
    try {
      await servicesAPI.deleteService(id);
      setMessage('Printing service deleted successfully!');
      await loadPrintingServices();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to delete printing service');
    }
  };

  const togglePrintingAvailability = async (service: any) => {
    try {
      await servicesAPI.updateService(service.id, { available: !service.available });
      setMessage(`Printing service ${service.available ? 'disabled' : 'enabled'} successfully!`);
      await loadPrintingServices();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to update printing service availability');
    }
  };

  const loadNotices = async () => {
    setLoadingNotices(true);
    try {
      const response = await fetch('/api/printing/notices');
      if (response.ok) {
        const data = await response.json();
        setNotices(data.data || []);
      }
    } catch (error) {
      console.error('Error loading notices:', error);
    } finally {
      setLoadingNotices(false);
    }
  };

  const addNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const response = await fetch('/api/printing/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newNotice),
      });
      
      if (response.ok) {
        setMessage('Notice added successfully!');
        setNewNotice({ title: '', content: '' });
        loadNotices();
      } else {
        const error = await response.json();
        setMessage(error.error || 'Failed to add notice');
      }
    } catch (e: any) {
      setMessage(e?.message || 'Failed to add notice');
    }
  };

  const deleteNotice = async (id: string) => {
    if (!confirm('Are you sure you want to delete this notice?')) return;
    try {
      const response = await fetch(`/api/printing/notices?id=${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setMessage('Notice deleted successfully!');
        loadNotices();
      } else {
        const error = await response.json();
        setMessage(error.error || 'Failed to delete notice');
      }
    } catch (e: any) {
      setMessage(e?.message || 'Failed to delete notice');
    }
  };

  const bulkImportServices = async () => {
    setBulkImporting(true);
    setMessage('');
    try {
      const servicesToImport = getServicesByType(serviceType);
      let successCount = 0;
      let errorCount = 0;

      for (const service of servicesToImport) {
        try {
          await fetch('/api/admin/add-service', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: service.name,
              description: service.description,
              price: service.price,
              category: service.category,
              service_type: serviceType,
              available: service.available,
              owner_id: adminId,
              image_url: service.image_url,
              map_link: service.map_link,
            }),
          });
          successCount++;
        } catch (e) {
          errorCount++;
        }
      }

      setMessage(`Bulk import completed! ${successCount} services added successfully${errorCount > 0 ? `, ${errorCount} failed` : ''}.`);
      loadServices();
    } catch (e: any) {
      setMessage(e?.message || 'Bulk import failed');
    } finally {
      setBulkImporting(false);
    }
  };

  const clearAllServices = async () => {
    if (!confirm(`Are you sure you want to delete all ${serviceType} services? This action cannot be undone.`)) {
      return;
    }
    
    setMessage('');
    try {
      let deletedCount = 0;
      for (const service of services) {
        try {
          await servicesAPI.deleteService(service.id);
          deletedCount++;
        } catch (e) {
          // ignore individual failures
        }
      }
      setMessage(`${deletedCount} services deleted successfully.`);
      loadServices();
    } catch (e: any) {
      setMessage(e?.message || 'Failed to clear services');
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-semibold text-gray-700">Checking admin access…</div>
      </div>
    );
  }

  if (!authorized) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white border-b border-gray-200">
          <div className="px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-4">
              <button
                onClick={() => setActiveTab('services')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'services' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Services
              </button>
              <Link
                href="/admin/canteen"
                className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:text-gray-700 bg-red-50 hover:bg-red-100 border border-red-200"
              >
                🍽️ Canteen Management
              </Link>
              <button
                onClick={() => setActiveTab('events')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'events' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Events
              </button>
              <button
                onClick={() => setActiveTab('rooms')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'rooms' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Rooms
              </button>
              <button
                onClick={() => setActiveTab('roommates')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'roommates' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Roommates
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'users' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Users
              </button>
              <button
                onClick={() => setActiveTab('laundry')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'laundry' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-700'}`}
              >
                🧺 Laundry
              </button>
              <button
                onClick={() => setActiveTab('mess')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'mess' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-700'}`}
              >
                🍱 Mess
              </button>
              <button
                onClick={() => setActiveTab('printing')}
                className={`px-3 py-2 rounded-md text-sm font-medium ${activeTab === 'printing' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-700'}`}
              >
                🖨️ Printing
              </button>
            </nav>
          </div>
        </div>

        <div className="py-6">
          {activeTab === 'services' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-medium text-gray-900">Manage Services</h2>
                    <select
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value as any)}
                      className="border rounded-md px-3 py-2"
                    >
                      <option value="mess">Mess</option>
                      <option value="canteen">Canteen</option>
                      <option value="printing">Printing</option>
                      <option value="laundry">Laundry</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={bulkImportServices}
                      disabled={bulkImporting}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-md text-sm font-medium"
                    >
                      {bulkImporting ? 'Importing...' : `Import All ${serviceType.charAt(0).toUpperCase() + serviceType.slice(1)} Services`}
                    </button>
                    <button
                      onClick={clearAllServices}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm font-medium"
                    >
                      Clear All {serviceType.charAt(0).toUpperCase() + serviceType.slice(1)} Services
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  {message && (
                    <div className={`mb-4 p-3 rounded-md ${message.includes('added') || message.includes('completed') || message.includes('deleted') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                      {message}
                    </div>
                  )}
                  
                  {/* Preview Section */}
                  <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                    <h3 className="font-semibold text-blue-900 mb-2">Available {serviceType.charAt(0).toUpperCase() + serviceType.slice(1)} Services to Import:</h3>
                    <div className="text-sm text-blue-800">
                      {getServicesByType(serviceType).map((service, index) => (
                        <div key={index} className="flex justify-between py-1">
                          <span>{service.name}</span>
                          <span>₹{service.price}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 text-xs text-blue-600">
                      Total: {getServicesByType(serviceType).length} services ready to import
                    </div>
                  </div>

                  {loadingServices ? (
                    <div>Loading services…</div>
                  ) : services.length === 0 ? (
                    <div className="text-gray-600">No services found. Use the "Import All" button above to add services.</div>
                  ) : (
                    <div className="space-y-3">
                      {services.map((s) => (
                        <div key={s.id} className="rounded-lg border p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="font-semibold text-lg">{s.name}</div>
                              <div className="text-sm text-gray-600 mb-2">₹{s.price} · {s.category || 'general'}</div>
                              {s.description && <p className="text-sm text-gray-700 mb-2">{s.description}</p>}
                              {(s.images?.length > 0 || s.image_url) && (
                                <div className="text-xs text-blue-600">📷 Images: {s.images?.length || 1}</div>
                              )}
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              <button
                                onClick={() => startEditService(s)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => toggleServiceAvailability(s)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${s.available ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800'}`}
                              >
                                {s.available ? 'Disable' : 'Enable'}
                              </button>
                              <button
                                onClick={() => deleteService(s.id)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-700"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          {(s.images?.length > 0 || s.image_url) && (
                            <div className="border-t pt-3">
                              <div className="text-xs font-medium text-gray-700 mb-2">Photos:</div>
                              <div className="flex flex-wrap gap-2">
                                {(s.images || [s.image_url]).filter(Boolean).map((img: string, idx: number) => (
                                  <img key={idx} src={img} alt={`Service ${idx + 1}`} className="w-16 h-16 object-cover rounded border" />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">{editingService ? 'Edit Service' : 'Add New Service'}</h2>
                  {editingService && (
                    <button
                      onClick={cancelServiceEdit}
                      className="mt-2 text-sm text-gray-500 hover:text-gray-700"
                    >
                      ← Cancel Edit
                    </button>
                  )}
                </div>
                <div className="p-6">
                  {message && (
                    <div className={`mb-4 p-3 rounded-md ${message.includes('added') || message.includes('Service added') || message.includes('updated') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                      {message}
                    </div>
                  )}
                  <form onSubmit={editingService ? editService : addService} className="space-y-4">
                    <input
                      type="text"
                      placeholder="Name"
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
                      placeholder="Price (₹)"
                      value={newService.price}
                      onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                      className="w-full border rounded-md px-3 py-2"
                      required
                      min="0"
                      step="0.01"
                    />
                    <input
                      type="tel"
                      placeholder="Contact Number"
                      value={newService.phone || ''}
                      onChange={(e) => setNewService({ ...newService, phone: e.target.value })}
                      className="w-full border rounded-md px-3 py-2"
                      pattern="[0-9]{10}"
                    />
                    <select
                      value={newService.category}
                      onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                      className="w-full border rounded-md px-3 py-2"
                    >
                      <option value="veg">Veg</option>
                      <option value="non-veg">Non-Veg</option>
                      <option value="service">Service</option>
                    </select>
                    <div className="border-2 border-dashed rounded-lg p-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {editingService ? 'Add More Photos' : 'Service Photos (Multiple)'}
                      </label>
                      {editingService && editingService.images?.length > 0 && (
                        <div className="mb-3">
                          <div className="text-xs text-gray-600 mb-2">Current Photos:</div>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {editingService.images.map((img: string, idx: number) => (
                              <img key={idx} src={img} alt={`Current ${idx + 1}`} className="w-12 h-12 object-cover rounded border" />
                            ))}
                          </div>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          setNewService({ ...newService, imageFiles: files });
                        }}
                        className="w-full text-sm"
                      />
                      {newService.imageFiles.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {newService.imageFiles.map((file, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs text-green-600">
                              <span>✓ {file.name}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const newFiles = newService.imageFiles.filter((_, i) => i !== idx);
                                  setNewService({ ...newService, imageFiles: newFiles });
                                }}
                                className="text-red-500 hover:text-red-700"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                          <p className="text-xs text-gray-500">Selected {newService.imageFiles.length} photo(s)</p>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">Google Map Link</label>
                      <input
                        type="url"
                        placeholder="https://maps.google.com/..."
                        value={newService.map_link}
                        onChange={(e) => setNewService({ ...newService, map_link: e.target.value })}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">Pricing Details (JSON)</label>
                      <textarea
                        placeholder='[{&quot;item&quot;: &quot;Daily Plan&quot;, &quot;price&quot;: 150}, {&quot;item&quot;: &quot;Weekly Plan&quot;, &quot;price&quot;: 1000}]'
                        value={newService.pricing_details}
                        onChange={(e) => setNewService({ ...newService, pricing_details: e.target.value })}
                        className="w-full border rounded-md px-3 py-2 text-sm font-mono"
                        rows={3}
                      />
                      <p className="text-xs text-gray-600 mt-1">Optional: JSON array for {serviceType} plans/pricing</p>
                    </div>
                    <label className="inline-flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={newService.available}
                        onChange={(e) => setNewService({ ...newService, available: e.target.checked })}
                      />
                      Available Today
                    </label>
                    <button type="submit" className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold px-4 py-2 rounded-lg">
                      {editingService ? 'Update Service' : 'Add Service'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'events' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">Manage Events</h2>
                </div>
                <div className="p-6">
                  {loadingEvents ? (
                    <div>Loading events…</div>
                  ) : events.length === 0 ? (
                    <div className="text-gray-600">No events found</div>
                  ) : (
                    <div className="space-y-3">
                      {events.map((ev: any) => (
                        <div key={ev.id} className="rounded-lg border p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="font-semibold text-lg">{ev.title}</div>
                              <div className="text-sm text-gray-600 mb-2">{ev.date} · {ev.location}</div>
                              {ev.description && <p className="text-sm text-gray-700 mb-2">{ev.description}</p>}
                              {ev.image_url && <div className="text-xs text-blue-600">📷 Image: Yes</div>}
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              <button
                                onClick={() => startEditEvent(ev)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteEvent(ev.id)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-700"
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
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">{editingEvent ? 'Edit Event' : 'Add New Event'}</h2>
                  {editingEvent && (
                    <button
                      onClick={cancelEventEdit}
                      className="mt-2 text-sm text-gray-500 hover:text-gray-700"
                    >
                      ← Cancel Edit
                    </button>
                  )}
                </div>
                <div className="p-6">
                  {message && (
                    <div className={`mb-4 p-3 rounded-md ${message.includes('successfully') || message.includes('added') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                      {message}
                    </div>
                  )}
                  <form onSubmit={editingEvent ? editEvent : addEvent} className="space-y-4">
                    <input
                      type="text"
                      placeholder="Title"
                      value={newEvent.title}
                      onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                      className="w-full border rounded-md px-3 py-2"
                      required
                    />
                    <textarea
                      placeholder="Description"
                      value={newEvent.description}
                      onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                      className="w-full border rounded-md px-3 py-2"
                      rows={3}
                    />
                    <input
                      type="date"
                      placeholder="Date"
                      value={newEvent.date}
                      onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                      className="w-full border rounded-md px-3 py-2"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Location"
                      value={newEvent.location}
                      onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                      className="w-full border rounded-md px-3 py-2"
                      required
                    />
                    <div className="border-t pt-4">
                      <h3 className="font-semibold text-sm text-gray-900 mb-2">Event Image</h3>
                      {editingEvent && editingEvent.image_url && (
                        <div className="mb-3">
                          <div className="text-xs text-gray-600 mb-2">Current Image:</div>
                          <img src={editingEvent.image_url} alt="Current" className="w-20 h-20 object-cover rounded border" />
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setNewEvent({ ...newEvent, imageFile: e.target.files?.[0] || null })}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                      />
                      {newEvent.imageFile && (
                        <p className="text-xs text-gray-600 mt-1">Selected: {newEvent.imageFile.name}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">Google Map Link</label>
                      <input
                        type="url"
                        placeholder="https://maps.google.com/..."
                        value={newEvent.map_link}
                        onChange={(e) => setNewEvent({ ...newEvent, map_link: e.target.value })}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">Registration Link *</label>
                      <input
                        type="url"
                        placeholder="https://forms.google.com/... or event registration URL"
                        value={newEvent.register_link}
                        onChange={(e) => setNewEvent({ ...newEvent, register_link: e.target.value })}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                      />
                      <p className="text-xs text-gray-600 mt-1">Users will click "Register Now" to open this link</p>
                    </div>
                    <button type="submit" className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold px-4 py-2 rounded-lg">
                      {editingEvent ? 'Update Event' : 'Add Event'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Users</h2>
              </div>
              <div className="p-6">
                {loadingUsers ? (
                  <div>Loading users…</div>
                ) : users.length === 0 ? (
                  <div className="text-gray-600">No users found</div>
                ) : (
                  <div className="space-y-3">
                    {users.map((u) => (
                      <div key={u.id} className="flex items-center justify-between rounded-lg border p-3">
                        <div>
                          <div className="font-semibold">{u.name || 'No Name'}</div>
                          <div className="text-sm text-gray-600">{u.email}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${u.is_verified ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                            {u.is_verified ? 'Verified' : 'Unverified'}
                          </span>
                          <button
                            onClick={() => verifyUser(u.id, !u.is_verified)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${u.is_verified ? 'bg-gray-100 text-gray-800' : 'bg-primary-100 text-primary-700'}`}
                          >
                            {u.is_verified ? 'Unverify' : 'Verify'}
                          </button>
                          <button
                            onClick={() => deleteUser(u.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-700 hover:bg-red-200"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'rooms' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">Manage Rooms</h2>
                </div>
                <div className="p-6">
                  {loadingRooms ? (
                    <div>Loading rooms…</div>
                  ) : rooms.length === 0 ? (
                    <div className="text-gray-600">No rooms found</div>
                  ) : (
                    <div className="space-y-3">
                      {rooms.map((r: any) => (
                        <div key={r.id} className="rounded-lg border p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="font-semibold text-lg">{r.title}</div>
                              <div className="text-sm text-gray-600 mb-2">₹{r.rent}/mo · {r.property_type} · {r.room_type} · {r.distance_km ? `${r.distance_km}km` : 'N/A'}</div>
                              {r.description && <p className="text-sm text-gray-700 mb-2">{r.description}</p>}
                              {r.gender_preference && r.gender_preference !== 'any' && (
                                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium mb-2">
                                  {r.gender_preference} only
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              <button
                                onClick={() => startEditRoom(r)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => toggleRoomAvailability(r)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${r.available ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800'}`}
                              >
                                {r.available ? 'Disable' : 'Enable'}
                              </button>
                              <button
                                onClick={() => deleteRoom(r.id)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-700"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          
                          {(r.images?.length > 0 || r.image_url) && (
                            <div className="border-t pt-3">
                              <div className="text-xs font-medium text-gray-700 mb-2">Photos ({r.images?.length || 1}):</div>
                              <div className="flex flex-wrap gap-2">
                                {(r.images || [r.image_url]).filter(Boolean).map((img: string, idx: number) => (
                                  <div key={idx} className="relative group">
                                    <img src={img} alt={`Room ${idx + 1}`} className="w-16 h-16 object-cover rounded border" />
                                    <button
                                      onClick={() => removeRoomImage(r, idx)}
                                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                      ×
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">{editingRoom ? 'Edit Room' : 'Add New Room'}</h2>
                  {editingRoom && (
                    <button
                      onClick={cancelEdit}
                      className="mt-2 text-sm text-gray-500 hover:text-gray-700"
                    >
                      ← Cancel Edit
                    </button>
                  )}
                </div>
                <div className="p-6">
                  {message && (
                    <div className={`mb-4 p-3 rounded-md text-sm ${message.includes('added') || message.includes('successfully') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                      {message}
                    </div>
                  )}
                  <form onSubmit={editingRoom ? editRoom : addRoom} className="space-y-3">
                    <input
                      type="text"
                      placeholder="Room Title"
                      value={newRoom.title}
                      onChange={(e) => setNewRoom({ ...newRoom, title: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      required
                    />
                    <textarea
                      placeholder="Description"
                      value={newRoom.description}
                      onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      rows={2}
                    />
                    <input
                      type="number"
                      placeholder="Rent (₹/month)"
                      value={newRoom.rent}
                      onChange={(e) => setNewRoom({ ...newRoom, rent: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      required
                      min="0"
                    />
                    <input
                      type="number"
                      placeholder="Distance (km)"
                      value={newRoom.distance_km}
                      onChange={(e) => setNewRoom({ ...newRoom, distance_km: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      step="0.1"
                    />
                    <select
                      value={newRoom.room_type}
                      onChange={(e) => setNewRoom({ ...newRoom, room_type: e.target.value as any })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                    >
                      <option value="single">Single</option>
                      <option value="double">Double</option>
                      <option value="triple">Triple</option>
                      <option value="shared">Shared</option>
                    </select>
                    <select
                      value={newRoom.property_type}
                      onChange={(e) => setNewRoom({ ...newRoom, property_type: e.target.value as any })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      required
                    >
                      <option value="1RK">1RK</option>
                      <option value="1BHK">1BHK</option>
                      <option value="2BHK">2BHK</option>
                      <option value="3BHK">3BHK</option>
                    </select>
                    <select
                      value={newRoom.furnishing}
                      onChange={(e) => setNewRoom({ ...newRoom, furnishing: e.target.value as any })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                    >
                      <option value="unfurnished">Unfurnished</option>
                      <option value="semi-furnished">Semi-Furnished</option>
                      <option value="fully-furnished">Fully-Furnished</option>
                    </select>
                    <select
                      value={newRoom.gender_preference}
                      onChange={(e) => setNewRoom({ ...newRoom, gender_preference: e.target.value as any })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                    >
                      <option value="any">Any Gender</option>
                      <option value="male">Boys Only</option>
                      <option value="female">Girls Only</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Amenities (comma-separated)"
                      value={newRoom.amenities}
                      onChange={(e) => setNewRoom({ ...newRoom, amenities: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                    />
                    <input
                      type="tel"
                      placeholder="Contact Number"
                      value={newRoom.contact}
                      onChange={(e) => setNewRoom({ ...newRoom, contact: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      required
                    />
                    <input
                      type="url"
                      placeholder="Map Link (Google Maps)"
                      value={newRoom.map_link}
                      onChange={(e) => setNewRoom({ ...newRoom, map_link: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                    />
                    <div className="border-2 border-dashed rounded-lg p-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {editingRoom ? 'Add More Photos' : 'Room Photos (Multiple)'}
                      </label>
                      {editingRoom && editingRoom.images?.length > 0 && (
                        <div className="mb-3">
                          <div className="text-xs text-gray-600 mb-2">Current Photos:</div>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {editingRoom.images.map((img: string, idx: number) => (
                              <div key={idx} className="relative group">
                                <img src={img} alt={`Current ${idx + 1}`} className="w-12 h-12 object-cover rounded border" />
                                <button
                                  type="button"
                                  onClick={() => removeRoomImage(editingRoom, idx)}
                                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          setNewRoom({ ...newRoom, imageFiles: files });
                        }}
                        className="w-full text-sm"
                      />
                      {newRoom.imageFiles.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {newRoom.imageFiles.map((file, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs text-green-600">
                              <span>✓ {file.name}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const newFiles = newRoom.imageFiles.filter((_, i) => i !== idx);
                                  setNewRoom({ ...newRoom, imageFiles: newFiles });
                                }}
                                className="text-red-500 hover:text-red-700"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                          <p className="text-xs text-gray-500">Selected {newRoom.imageFiles.length} photo(s)</p>
                        </div>
                      )}
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-primary-600 text-white py-2 rounded-md font-semibold text-sm hover:bg-primary-700"
                    >
                      {editingRoom ? 'Update Room' : 'Add Room'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'roommates' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">Manage Roommate Listings</h2>
                </div>
                <div className="p-6">
                  {loadingRoommates ? (
                    <div>Loading roommate listings…</div>
                  ) : roommates.length === 0 ? (
                    <div className="text-gray-600">No roommate listings found</div>
                  ) : (
                    <div className="space-y-3">
                      {roommates.map((rm: any) => (
                        <div key={rm.id} className="flex items-center justify-between rounded-lg border p-3">
                          <div className="flex-1">
                            <div className="font-semibold">{rm.name}</div>
                            <div className="text-sm text-gray-600">{rm.gender} · Budget: ₹{rm.budget || 'N/A'} · {rm.location || 'N/A'}</div>
                            {rm.image_url && <div className="text-xs text-blue-600">📷 Image: Yes</div>}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => startEditRoommate(rm)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => toggleRoommateAvailability(rm)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${rm.available ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800'}`}
                            >
                              {rm.available ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              onClick={() => deleteRoommate(rm.id)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-700"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">{editingRoommate ? 'Edit Roommate Listing' : 'Add Roommate Listing'}</h2>
                  {editingRoommate && (
                    <button
                      onClick={cancelRoommateEdit}
                      className="mt-2 text-sm text-gray-500 hover:text-gray-700"
                    >
                      ← Cancel Edit
                    </button>
                  )}
                </div>
                <div className="p-6 max-h-[600px] overflow-y-auto">
                  {message && (
                    <div className={`mb-4 p-3 rounded-md text-sm ${message.includes('added') || message.includes('successfully') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                      {message}
                    </div>
                  )}
                  <form onSubmit={editingRoommate ? editRoommate : addRoommate} className="space-y-3">
                    <input
                      type="text"
                      placeholder="Name"
                      value={newRoommate.name}
                      onChange={(e) => setNewRoommate({ ...newRoommate, name: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      required
                    />
                    <select
                      value={newRoommate.gender}
                      onChange={(e) => setNewRoommate({ ...newRoommate, gender: e.target.value as any })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                    >
                      <option value="male">Boys</option>
                      <option value="female">Girls</option>
                      <option value="any">Any</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Budget (₹/month)"
                      value={newRoommate.budget}
                      onChange={(e) => setNewRoommate({ ...newRoommate, budget: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      min="0"
                    />
                    <input
                      type="text"
                      placeholder="Location/Area"
                      value={newRoommate.location}
                      onChange={(e) => setNewRoommate({ ...newRoommate, location: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                    />
                    <textarea
                      placeholder="Preferences"
                      value={newRoommate.preferences}
                      onChange={(e) => setNewRoommate({ ...newRoommate, preferences: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      rows={2}
                    />
                    <input
                      type="tel"
                      placeholder="Contact Number"
                      value={newRoommate.contact}
                      onChange={(e) => setNewRoommate({ ...newRoommate, contact: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      required
                    />
                    <div className="border-2 border-dashed rounded-lg p-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {editingRoommate ? 'Change Photo' : 'Profile Photo'}
                      </label>
                      {editingRoommate && editingRoommate.image_url && (
                        <div className="mb-3">
                          <div className="text-xs text-gray-600 mb-2">Current Photo:</div>
                          <img src={editingRoommate.image_url} alt="Current" className="w-16 h-16 object-cover rounded border" />
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setNewRoommate({ ...newRoommate, imageFile: e.target.files?.[0] || null })}
                        className="w-full text-sm"
                      />
                      {newRoommate.imageFile && <p className="text-xs text-green-600 mt-1">✓ {newRoommate.imageFile.name}</p>}
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-primary-600 text-white py-2 rounded-md font-semibold text-sm hover:bg-primary-700"
                    >
                      {editingRoommate ? 'Update Roommate' : 'Add Roommate'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'laundry' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">Manage Laundry Shops</h2>
                </div>
                <div className="p-6">
                  {loadingLaundry ? (
                    <div>Loading laundry shops…</div>
                  ) : laundryShops.length === 0 ? (
                    <div className="text-gray-600">No laundry shops found</div>
                  ) : (
                    <div className="space-y-3">
                      {laundryShops.map((shop: any) => (
                        <div key={shop.id} className="rounded-lg border p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="font-semibold text-lg">{shop.name}</div>
                              <div className="text-sm text-gray-600 mb-2">₹{shop.price} · {shop.description}</div>
                              {shop.phone && (
                                <div className="text-sm text-blue-600 mb-2">📞 Contact: {shop.phone}</div>
                              )}
                              {(shop.images?.length > 0 || shop.image_url) && (
                                <div className="text-xs text-blue-600">📷 Images: {shop.images?.length || 1}</div>
                              )}
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              {shop.phone && (
                                <button
                                  onClick={() => window.open(`tel:${shop.phone}`)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-green-100 text-green-700 hover:bg-green-200"
                                >
                                  Call
                                </button>
                              )}
                              <button
                                onClick={() => startEditLaundry(shop)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => toggleLaundryAvailability(shop)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${shop.available ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800'}`}
                              >
                                {shop.available ? 'Disable' : 'Enable'}
                              </button>
                              <button
                                onClick={() => deleteLaundryShop(shop.id)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-700"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          {(shop.images?.length > 0 || shop.image_url) && (
                            <div className="border-t pt-3">
                              <div className="text-xs font-medium text-gray-700 mb-2">Photos:</div>
                              <div className="flex flex-wrap gap-2">
                                {(shop.images || [shop.image_url]).filter(Boolean).map((img: string, idx: number) => (
                                  <img key={idx} src={img} alt={`Shop ${idx + 1}`} className="w-16 h-16 object-cover rounded border" />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">{editingLaundry ? 'Edit Laundry Shop' : 'Add Laundry Shop'}</h2>
                  {editingLaundry && (
                    <button
                      onClick={cancelLaundryEdit}
                      className="mt-2 text-sm text-gray-500 hover:text-gray-700"
                    >
                      ← Cancel Edit
                    </button>
                  )}
                </div>
                <div className="p-6 max-h-[600px] overflow-y-auto">
                  {message && (
                    <div className={`mb-4 p-3 rounded-md text-sm ${message.includes('added') || message.includes('successfully') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                      {message}
                    </div>
                  )}
                  <form onSubmit={editingLaundry ? editLaundryShop : addLaundryShop} className="space-y-3">
                    <input
                      type="text"
                      placeholder="Shop Name"
                      value={newLaundry.name}
                      onChange={(e) => setNewLaundry({ ...newLaundry, name: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      required
                    />
                    <textarea
                      placeholder="Description"
                      value={newLaundry.description}
                      onChange={(e) => setNewLaundry({ ...newLaundry, description: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      rows={2}
                    />
                    <input
                      type="number"
                      placeholder="Base Price (₹)"
                      value={newLaundry.price}
                      onChange={(e) => setNewLaundry({ ...newLaundry, price: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      required
                      min="0"
                    />
                    <input
                      type="tel"
                      placeholder="Mobile Number"
                      value={newLaundry.phone}
                      onChange={(e) => setNewLaundry({ ...newLaundry, phone: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      required
                      pattern="[0-9]{10}"
                    />
                    <input
                      type="text"
                      placeholder="Address"
                      value={newLaundry.address}
                      onChange={(e) => setNewLaundry({ ...newLaundry, address: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                    />
                    <input
                      type="url"
                      placeholder="Location URL (Google Maps)"
                      value={newLaundry.location_url}
                      onChange={(e) => setNewLaundry({ ...newLaundry, location_url: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                    />
                    
                    {/* Time Availability */}
                    <div className="border rounded-md p-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Time Availability</label>
                      <div className="space-y-2">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={newLaundry.time_morning}
                            onChange={(e) => setNewLaundry({ ...newLaundry, time_morning: e.target.checked })}
                            className="mr-2"
                          />
                          Morning (6 AM - 12 PM)
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={newLaundry.time_afternoon}
                            onChange={(e) => setNewLaundry({ ...newLaundry, time_afternoon: e.target.checked })}
                            className="mr-2"
                          />
                          Afternoon (12 PM - 6 PM)
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={newLaundry.time_evening}
                            onChange={(e) => setNewLaundry({ ...newLaundry, time_evening: e.target.checked })}
                            className="mr-2"
                          />
                          Evening (6 PM - 10 PM)
                        </label>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <input
                          type="time"
                          placeholder="Start Time"
                          value={newLaundry.start_time}
                          onChange={(e) => setNewLaundry({ ...newLaundry, start_time: e.target.value })}
                          className="border rounded-md px-3 py-2 text-sm"
                        />
                        <input
                          type="time"
                          placeholder="End Time"
                          value={newLaundry.end_time}
                          onChange={(e) => setNewLaundry({ ...newLaundry, end_time: e.target.value })}
                          className="border rounded-md px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div className="border-2 border-dashed rounded-lg p-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {editingLaundry ? 'Add More Photos' : 'Shop Photos (Multiple)'}
                      </label>
                      {editingLaundry && editingLaundry.images?.length > 0 && (
                        <div className="mb-3">
                          <div className="text-xs text-gray-600 mb-2">Current Photos:</div>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {editingLaundry.images.map((img: string, idx: number) => (
                              <img key={idx} src={img} alt={`Current ${idx + 1}`} className="w-12 h-12 object-cover rounded border" />
                            ))}
                          </div>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          setNewLaundry({ ...newLaundry, imageFiles: files });
                        }}
                        className="w-full text-sm"
                      />
                      {newLaundry.imageFiles.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {newLaundry.imageFiles.map((file, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs text-green-600">
                              <span>✓ {file.name}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const newFiles = newLaundry.imageFiles.filter((_, i) => i !== idx);
                                  setNewLaundry({ ...newLaundry, imageFiles: newFiles });
                                }}
                                className="text-red-500 hover:text-red-700"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                          <p className="text-xs text-gray-500">Selected {newLaundry.imageFiles.length} photo(s)</p>
                        </div>
                      )}
                    </div>
                    <textarea
                      placeholder='[{"item": "Per KG", "price": 50}, {"item": "Shirt", "price": 20}]'
                      value={newLaundry.pricing_details}
                      onChange={(e) => setNewLaundry({ ...newLaundry, pricing_details: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm font-mono"
                      rows={3}
                    />
                    <button
                      type="submit"
                      className="w-full bg-primary-600 text-white py-2 rounded-md font-semibold text-sm hover:bg-primary-700"
                    >
                      {editingLaundry ? 'Update Laundry Shop' : 'Add Laundry Shop'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'mess' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">Manage Mess Services</h2>
                </div>
                <div className="p-6">
                  {loadingMess ? (
                    <div>Loading mess services…</div>
                  ) : messServices.length === 0 ? (
                    <div className="text-gray-600">No mess services found</div>
                  ) : (
                    <div className="space-y-3">
                      {messServices.map((service: any) => (
                        <div key={service.id} className="rounded-lg border p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="font-semibold text-lg">{service.name}</div>
                              <div className="text-sm text-gray-600 mb-2">₹{service.price} · {service.description}</div>
                              {service.phone && (
                                <div className="text-sm text-blue-600 mb-2">📞 Contact: {service.phone}</div>
                              )}
                              {(service.images?.length > 0 || service.image_url) && (
                                <div className="text-xs text-blue-600">📷 Images: {service.images?.length || 1}</div>
                              )}
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              {service.phone && (
                                <button
                                  onClick={() => window.open(`tel:${service.phone}`)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-green-100 text-green-700 hover:bg-green-200"
                                >
                                  Call
                                </button>
                              )}
                              <button
                                onClick={() => startEditMess(service)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => toggleMessAvailability(service)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${service.available ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800'}`}
                              >
                                {service.available ? 'Disable' : 'Enable'}
                              </button>
                              <button
                                onClick={() => deleteMessService(service.id)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-700"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          {(service.images?.length > 0 || service.image_url) && (
                            <div className="border-t pt-3">
                              <div className="text-xs font-medium text-gray-700 mb-2">Photos:</div>
                              <div className="flex flex-wrap gap-2">
                                {(service.images || [service.image_url]).filter(Boolean).map((img: string, idx: number) => (
                                  <img key={idx} src={img} alt={`Service ${idx + 1}`} className="w-16 h-16 object-cover rounded border" />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">{editingMess ? 'Edit Mess Service' : 'Add Mess Service'}</h2>
                  {editingMess && (
                    <button
                      onClick={cancelMessEdit}
                      className="mt-2 text-sm text-gray-500 hover:text-gray-700"
                    >
                      ← Cancel Edit
                    </button>
                  )}
                </div>
                <div className="p-6">
                  <form onSubmit={editingMess ? editMessService : addMessService} className="space-y-3">
                    <input
                      type="text"
                      placeholder="Service Name"
                      value={newMess.name}
                      onChange={(e) => setNewMess({ ...newMess, name: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      required
                    />
                    <textarea
                      placeholder="Description"
                      value={newMess.description}
                      onChange={(e) => setNewMess({ ...newMess, description: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      rows={2}
                    />
                    <input
                      type="number"
                      placeholder="Base Price (₹)"
                      value={newMess.price}
                      onChange={(e) => setNewMess({ ...newMess, price: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      required
                      min="0"
                    />
                    <input
                      type="tel"
                      placeholder="Contact Number"
                      value={newMess.phone}
                      onChange={(e) => setNewMess({ ...newMess, phone: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm"
                      pattern="[0-9]{10}"
                    />
                    <div className="border-2 border-dashed rounded-lg p-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {editingMess ? 'Add More Photos' : 'Service Photos (Multiple)'}
                      </label>
                      {editingMess && editingMess.images?.length > 0 && (
                        <div className="mb-3">
                          <div className="text-xs text-gray-600 mb-2">Current Photos:</div>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {editingMess.images.map((img: string, idx: number) => (
                              <img key={idx} src={img} alt={`Current ${idx + 1}`} className="w-12 h-12 object-cover rounded border" />
                            ))}
                          </div>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          setNewMess({ ...newMess, imageFiles: files });
                        }}
                        className="w-full text-sm"
                      />
                      {newMess.imageFiles.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {newMess.imageFiles.map((file, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs text-green-600">
                              <span>✓ {file.name}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const newFiles = newMess.imageFiles.filter((_, i) => i !== idx);
                                  setNewMess({ ...newMess, imageFiles: newFiles });
                                }}
                                className="text-red-500 hover:text-red-700"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                          <p className="text-xs text-gray-500">Selected {newMess.imageFiles.length} photo(s)</p>
                        </div>
                      )}
                    </div>
                    <textarea
                      placeholder='[{&quot;item&quot;: &quot;Daily Plan&quot;, &quot;price&quot;: 150}, {&quot;item&quot;: &quot;Monthly Plan&quot;, &quot;price&quot;: 3500}]'
                      value={newMess.pricing_details}
                      onChange={(e) => setNewMess({ ...newMess, pricing_details: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 text-sm font-mono"
                      rows={3}
                    />
                    <button
                      type="submit"
                      className="w-full bg-primary-600 text-white py-2 rounded-md font-semibold text-sm hover:bg-primary-700"
                    >
                      {editingMess ? 'Update Mess Service' : 'Add Mess Service'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'printing' && (
            <div className="space-y-6">
              {/* Printing Services */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white shadow rounded-lg overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-medium text-gray-900">Manage Printing Services</h2>
                  </div>
                  <div className="p-6">
                    {loadingPrinting ? (
                      <div>Loading printing services…</div>
                    ) : printingServices.length === 0 ? (
                      <div className="text-gray-600">No printing services found</div>
                    ) : (
                      <div className="space-y-3">
                        {printingServices.map((service: any) => (
                          <div key={service.id} className="rounded-lg border p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <div className="font-semibold text-lg">{service.name}</div>
                                <div className="text-sm text-gray-600 mb-2">₹{service.price} · {service.description}</div>
                                {(service.images?.length > 0 || service.image_url) && (
                                  <div className="text-xs text-blue-600">📷 Images: {service.images?.length || 1}</div>
                                )}
                              </div>
                              <div className="flex items-center gap-2 ml-4">
                                <button
                                  onClick={() => startEditPrinting(service)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => togglePrintingAvailability(service)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${service.available ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800'}`}
                                >
                                  {service.available ? 'Disable' : 'Enable'}
                                </button>
                                <button
                                  onClick={() => deletePrintingService(service.id)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-700"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                            {(service.images?.length > 0 || service.image_url) && (
                              <div className="border-t pt-3">
                                <div className="text-xs font-medium text-gray-700 mb-2">Photos:</div>
                                <div className="flex flex-wrap gap-2">
                                  {(service.images || [service.image_url]).filter(Boolean).map((img: string, idx: number) => (
                                    <img key={idx} src={img} alt={`Service ${idx + 1}`} className="w-16 h-16 object-cover rounded border" />
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="bg-white shadow rounded-lg overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-medium text-gray-900">{editingPrinting ? 'Edit Printing Service' : 'Add Printing Service'}</h2>
                    {editingPrinting && (
                      <button
                        onClick={cancelPrintingEdit}
                        className="mt-2 text-sm text-gray-500 hover:text-gray-700"
                      >
                        ← Cancel Edit
                      </button>
                    )}
                  </div>
                  <div className="p-6">
                    <form onSubmit={editingPrinting ? editPrintingService : addPrintingService} className="space-y-3">
                      <input
                        type="text"
                        placeholder="Service Name"
                        value={newPrinting.name}
                        onChange={(e) => setNewPrinting({ ...newPrinting, name: e.target.value })}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        required
                      />
                      <textarea
                        placeholder="Description"
                        value={newPrinting.description}
                        onChange={(e) => setNewPrinting({ ...newPrinting, description: e.target.value })}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        rows={2}
                      />
                      <input
                        type="number"
                        placeholder="Base Price (₹)"
                        value={newPrinting.price}
                        onChange={(e) => setNewPrinting({ ...newPrinting, price: e.target.value })}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        required
                        min="0"
                      />
                      <div className="border-2 border-dashed rounded-lg p-3">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {editingPrinting ? 'Add More Photos' : 'Service Photos (Multiple)'}
                        </label>
                        {editingPrinting && editingPrinting.images?.length > 0 && (
                          <div className="mb-3">
                            <div className="text-xs text-gray-600 mb-2">Current Photos:</div>
                            <div className="flex flex-wrap gap-2 mb-3">
                              {editingPrinting.images.map((img: string, idx: number) => (
                                <img key={idx} src={img} alt={`Current ${idx + 1}`} className="w-12 h-12 object-cover rounded border" />
                              ))}
                            </div>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);
                            setNewPrinting({ ...newPrinting, imageFiles: files });
                          }}
                          className="w-full text-sm"
                        />
                        {newPrinting.imageFiles.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {newPrinting.imageFiles.map((file, idx) => (
                              <div key={idx} className="flex items-center justify-between text-xs text-green-600">
                                <span>✓ {file.name}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newFiles = newPrinting.imageFiles.filter((_, i) => i !== idx);
                                    setNewPrinting({ ...newPrinting, imageFiles: newFiles });
                                  }}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                            <p className="text-xs text-gray-500">Selected {newPrinting.imageFiles.length} photo(s)</p>
                          </div>
                        )}
                      </div>
                      <textarea
                        placeholder='[{"item": "Black & White", "price": 2}, {"item": "Color Print", "price": 10}]'
                        value={newPrinting.pricing_details}
                        onChange={(e) => setNewPrinting({ ...newPrinting, pricing_details: e.target.value })}
                        className="w-full border rounded-md px-3 py-2 text-sm font-mono"
                        rows={3}
                      />
                      <button
                        type="submit"
                        className="w-full bg-primary-600 text-white py-2 rounded-md font-semibold text-sm hover:bg-primary-700"
                      >
                        {editingPrinting ? 'Update Printing Service' : 'Add Printing Service'}
                      </button>
                    </form>
                  </div>
                </div>
              </div>

              {/* Notices Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white shadow rounded-lg overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-medium text-gray-900">Manage Printing Notices</h2>
                  </div>
                  <div className="p-6">
                    {loadingNotices ? (
                      <div>Loading notices…</div>
                    ) : notices.length === 0 ? (
                      <div className="text-gray-600">No notices found</div>
                    ) : (
                      <div className="space-y-3">
                        {notices.map((notice: any) => (
                          <div key={notice.id} className="rounded-lg border p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="font-semibold text-lg">{notice.title}</div>
                                <p className="text-sm text-gray-600 mt-1">{notice.content}</p>
                                <div className="text-xs text-gray-500 mt-2">
                                  {new Date(notice.created_at).toLocaleDateString()}
                                </div>
                              </div>
                              <button
                                onClick={() => deleteNotice(notice.id)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-700 hover:bg-red-200 ml-4"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="bg-white shadow rounded-lg overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-medium text-gray-900">Add New Notice</h2>
                  </div>
                  <div className="p-6">
                    {message && (
                      <div className={`mb-4 p-3 rounded-md text-sm ${message.includes('successfully') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                        {message}
                      </div>
                    )}
                    <form onSubmit={addNotice} className="space-y-3">
                      <input
                        type="text"
                        placeholder="Notice Title"
                        value={newNotice.title}
                        onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        required
                      />
                      <textarea
                        placeholder="Notice Content"
                        value={newNotice.content}
                        onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        rows={4}
                        required
                      />
                      <button
                        type="submit"
                        className="w-full bg-primary-600 text-white py-2 rounded-md font-semibold text-sm hover:bg-primary-700"
                      >
                        Add Notice
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
