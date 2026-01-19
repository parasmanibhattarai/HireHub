"use client";

import { motion } from 'motion/react';
import { Building2, Package, LogOut, Bell, Calendar, ChevronRight, Activity, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '../../../lib/api';
import { clearAuthStorage } from '../../../lib/auth';
import { formatCurrency, formatDate } from '../../../lib/formatters';
import { useAuthGuard } from '../../../lib/useAuth';

export default function SupplierDashboard() {
  const router = useRouter();
  const { user, loading } = useAuthGuard({ requiredRoles: ['SUPPLIER_ADMIN'] });
  const [supplierName, setSupplierName] = useState('Supplier');
  const [stats, setStats] = useState({ totalProducts: 0, totalStock: 0, availableToday: 0, onHire: 0 });
  const [recentActivities, setRecentActivities] = useState([]);
  const [bookingCounts, setBookingCounts] = useState({ past: 0, present: 0, future: 0 });
  const [isLoading, setIsLoading] = useState(true);

  const companyName = useMemo(() => supplierName, [supplierName]);

  useEffect(() => {
    if (loading) return;

    const loadDashboard = async () => {
      setIsLoading(true);
      try {
        const [supplierResponse, statsResponse, bookingsResponse] = await Promise.all([
          apiRequest('/suppliers/me'),
          apiRequest('/products/stats'),
          apiRequest('/bookings/supplier'),
        ]);
        setSupplierName(supplierResponse?.supplier?.businessName || user?.email || 'Supplier');
        setStats(statsResponse?.stats || { totalProducts: 0, totalStock: 0, availableToday: 0, onHire: 0 });

        const bookings = bookingsResponse?.bookings || [];
        const counts = { past: 0, present: 0, future: 0 };
        bookings.forEach((booking) => {
          if (['JOB_COMPLETED', 'CANCELLED'].includes(booking.fulfillmentStatus)) {
            counts.past += 1;
          } else if (['ON_HIRE', 'OFF_HIRED', 'PICKUP_SCHEDULED'].includes(booking.fulfillmentStatus)) {
            counts.present += 1;
          } else {
            counts.future += 1;
          }
        });
        setBookingCounts(counts);

        const activities = bookings
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 8)
          .map((booking) => {
            const item = booking.items?.[0];
            const status = booking.fulfillmentStatus || 'Update';
            let icon = Calendar;
            let bgColor = 'bg-green-100';
            let iconColor = 'text-green-600';
            let label = 'Booking update';
            if (['QUOTE_REQUESTED', 'AWAITING_CONFIRMATION'].includes(status)) {
              icon = Clock;
              bgColor = 'bg-yellow-100';
              iconColor = 'text-yellow-600';
              label = 'New request';
            } else if (['JOB_COMPLETED', 'CANCELLED'].includes(status)) {
              icon = CheckCircle;
              bgColor = 'bg-gray-100';
              iconColor = 'text-gray-600';
              label = 'Completed';
            } else if (status === 'ON_HIRE') {
              icon = AlertCircle;
              bgColor = 'bg-blue-100';
              iconColor = 'text-blue-600';
              label = 'On hire';
            }

            return {
              id: booking._id,
              type: label,
              customer: 'Customer',
              equipment: item?.titleSnapshot || 'Booking',
              timestamp: formatDate(booking.createdAt),
              date: new Date(booking.createdAt),
              icon,
              iconColor,
              bgColor,
              action: status.toLowerCase().replace('_', ' '),
              details: formatCurrency(booking.estimatedTotal),
            };
          });
        setRecentActivities(activities);
      } catch (error) {
        setSupplierName(user?.email || 'Supplier');
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, [loading, user]);

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch (error) {
      // Ignore API errors and clear local auth anyway.
    } finally {
      clearAuthStorage();
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24">
      <div className="max-w-[1600px] mx-auto px-16 py-8">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-black mb-2">
                Welcome, {companyName}
              </h1>
              <p className="text-gray-600" style={{ fontSize: '18px' }}>
                What would you like to do today?
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative p-2.5 border border-gray-300 rounded-lg hover:border-black transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-xs rounded-full flex items-center justify-center">
                  5
                </span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 rounded-lg hover:border-black transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Three Main Sections */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. Your Activity */}
            <Link href="/dashboard/supplier/activity">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-yellow-400 hover:shadow-2xl transition-all cursor-pointer group h-full"
                whileHover={{ y: -8 }}
              >
                <div className="flex flex-col h-full">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-3 bg-purple-100 rounded-xl group-hover:bg-purple-400 transition-colors">
                      <Activity className="w-7 h-7 text-purple-600 group-hover:text-black transition-colors" />
                    </div>
                    <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-black group-hover:translate-x-1 transition-all" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-black mb-2 text-2xl">Your Activity</h3>
                    <p className="text-gray-600 text-sm mb-3">View and manage all your past, present and future hires</p>
                  </div>
                  <div className="flex items-center gap-4 pt-3 border-t border-gray-200">
                    <div className="text-center">
                      <p className="text-2xl text-black mb-1">{isLoading ? '...' : bookingCounts.past}</p>
                      <p className="text-xs text-gray-500">Past</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl text-black mb-1">{isLoading ? '...' : bookingCounts.present}</p>
                      <p className="text-xs text-gray-500">Present</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl text-black mb-1">{isLoading ? '...' : bookingCounts.future}</p>
                      <p className="text-xs text-gray-500">Future</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>

            {/* 2. Your Products */}
            <Link href="/dashboard/supplier/products">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-yellow-400 hover:shadow-2xl transition-all cursor-pointer group h-full"
                whileHover={{ y: -8 }}
              >
                <div className="flex flex-col h-full">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-3 bg-green-100 rounded-xl group-hover:bg-green-400 transition-colors">
                      <Package className="w-7 h-7 text-green-600 group-hover:text-black transition-colors" />
                    </div>
                    <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-black group-hover:translate-x-1 transition-all" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-black mb-2 text-2xl">Your Products</h3>
                    <p className="text-gray-600 text-sm mb-3">Manage your inventory and add new equipment to your catalogue</p>
                  </div>
                  <div className="flex items-center gap-4 pt-3 border-t border-gray-200">
                    <div className="text-center">
                      <p className="text-2xl text-black mb-1">{isLoading ? '...' : stats.totalProducts}</p>
                      <p className="text-xs text-gray-500">Total</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl text-black mb-1">{isLoading ? '...' : stats.availableToday}</p>
                      <p className="text-xs text-gray-500">Available</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl text-black mb-1">{isLoading ? '...' : stats.onHire}</p>
                      <p className="text-xs text-gray-500">On Hire</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>

            {/* 3. Profile */}
            <Link href="/dashboard/supplier/profile">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-yellow-400 hover:shadow-2xl transition-all cursor-pointer group h-full"
                whileHover={{ y: -8 }}
              >
                <div className="flex flex-col h-full">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-3 bg-blue-100 rounded-xl group-hover:bg-blue-400 transition-colors">
                      <Building2 className="w-7 h-7 text-blue-600 group-hover:text-black transition-colors" />
                    </div>
                    <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-black group-hover:translate-x-1 transition-all" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-black mb-2 text-2xl">Profile</h3>
                    <p className="text-gray-600 text-sm mb-3">Manage your business profile, settings and payment information</p>
                  </div>
                  <div className="flex items-center gap-4 pt-3 border-t border-gray-200">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <p className="text-xs text-gray-500">Active</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <p className="text-xs text-gray-500">Verified</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>
          </div>
        </motion.div>

        {/* Recent Activities Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-white border border-gray-200 rounded-xl p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-100 rounded-xl">
                <Activity className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-black text-2xl">Recent Activities</h2>
                <p className="text-gray-600 text-sm">Latest updates and actions from your customers</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {recentActivities.slice(0, 6).map((activity, index) => {
              const IconComponent = activity.icon;
              return (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.5 + index * 0.05 }}
                  className="group p-5 border border-gray-200 rounded-xl hover:border-gray-400 hover:shadow-md transition-all"
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div className={`p-3 ${activity.bgColor} rounded-xl group-hover:scale-110 transition-transform flex-shrink-0`}>
                      <IconComponent className={`w-5 h-5 ${activity.iconColor}`} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1">
                          <h3 className="text-black mb-1">
                            <span className="font-medium">{activity.customer}</span>
                            <span className="text-gray-600 mx-1.5">·</span>
                            <span className="text-gray-700">{activity.action}</span>
                          </h3>
                          <p className="text-sm text-gray-600 mb-1.5">{activity.equipment}</p>
                          <p className="text-xs text-gray-500">{activity.details}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <span className={`px-2.5 py-1 rounded-full text-xs whitespace-nowrap ${
                            activity.type === 'New Booking' 
                              ? 'bg-green-100 text-green-700' 
                              : activity.type === 'Payment Received'
                              ? 'bg-blue-100 text-blue-700'
                              : activity.type === 'New Message'
                              ? 'bg-purple-100 text-purple-700'
                              : activity.type === 'Equipment Returned'
                              ? 'bg-orange-100 text-orange-700'
                              : activity.type === 'Quote Request'
                              ? 'bg-yellow-100 text-yellow-700'
                              : activity.type === 'Review Submitted'
                              ? 'bg-pink-100 text-pink-700'
                              : 'bg-teal-100 text-teal-700'
                          }`}>
                            {activity.type}
                          </span>
                          <span className="text-xs text-gray-500">{activity.timestamp}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* View All Activities Button */}
          <div className="mt-6 text-center">
            <Link href="/dashboard/supplier/activity">
              <button className="px-6 py-2.5 border border-gray-300 rounded-lg hover:border-black hover:bg-black hover:text-white transition-all text-sm inline-flex items-center gap-2">
                View All Activities
                <ChevronRight className="w-4 h-4" />
              </button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
