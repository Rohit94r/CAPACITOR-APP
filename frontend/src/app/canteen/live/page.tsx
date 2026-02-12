'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

interface Order {
  id: string;
  student_name: string;
  items: any[];
  total_amount: number;
  created_at: string;
}

export default function LiveOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [audio] = useState(typeof Audio !== 'undefined' ? new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS57OihUBELTKXh8bllHAU2jdXvzn0vBSh+zPDajzsKFGO56+mjUhELTKXh8bllHAU2jdXvzn0vBSh+zPDajzsKFGO56+mjUhELTKXh8bllHAU2jdXvzn0vBQ==') : null);

  useEffect(() => {
    loadOrders();
    setupRealtime();
  }, []);

  const setupRealtime = () => {
    const channel = supabase
      .channel('orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'canteen_orders' }, (payload) => {
        setOrders(prev => [payload.new as Order, ...prev]);
        playSound();
      })
      .subscribe();

    const interval = setInterval(loadOrders, 3000);

    return () => { 
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  };

  const loadOrders = async () => {
    const { data } = await supabase
      .from('canteen_orders')
      .select('*')
      .gte('created_at', new Date(Date.now() - 15 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false });
    if (data) setOrders(data);
  };

  const playSound = () => {
    if (audio) {
      audio.play().catch(() => {});
      if (navigator.vibrate) navigator.vibrate(200);
    }
  };

  const getTimeStatus = (createdAt: string) => {
    const now = new Date().getTime();
    const orderTime = new Date(createdAt).getTime();
    const diff = (now - orderTime) / 1000 / 60;
    return diff >= 5;
  };

  const formatTime = (createdAt: string) => {
    return new Date(createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-red-600 text-white p-6 rounded-lg mb-6 text-center">
          <h1 className="text-3xl font-bold">🔴 LIVE ORDERS – ATHARVA CANTEEN</h1>
        </div>

        <div className="space-y-4">
          {orders.map(order => {
            const isReady = getTimeStatus(order.created_at);
            return (
              <div key={order.id} className="bg-white rounded-lg p-6 shadow-md">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold">Order #{order.id.slice(0, 8)}</h2>
                    <p className="text-gray-600">{formatTime(order.created_at)}</p>
                    <p className="text-sm text-gray-700 mt-1">👤 {order.student_name}</p>
                  </div>
                </div>

                <div className="mb-4">
                  {order.items.map((item: any, idx: number) => (
                    <div key={idx} className="text-lg">
                      • {item.name} × {item.qty}
                    </div>
                  ))}
                </div>

                <div className="text-2xl font-bold text-green-600 mb-4">
                  ₹{order.total_amount} PAID
                </div>

                <div className="text-xl font-bold p-4 rounded-lg text-center bg-green-100 text-green-800">
                  ✅ Collect Your Order
                </div>
              </div>
            );
          })}

          {orders.length === 0 && (
            <div className="text-center py-20 text-gray-500">
              <div className="text-6xl mb-4">🍽️</div>
              <p className="text-xl">No orders yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
