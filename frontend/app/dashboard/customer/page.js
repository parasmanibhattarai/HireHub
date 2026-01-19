"use client";

import { motion } from 'motion/react';
import { User, LogOut, Bell, Briefcase, DollarSign, Activity, CheckCircle, Clock, AlertCircle, ArrowRight, ChevronRight, FileText } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '../../../lib/api';
import { clearAuthStorage } from '../../../lib/auth';
import { formatDateRange } from '../../../lib/formatters';
import { useAuthGuard } from '../../../lib/useAuth';

export default function CustomerDashboard() {
  const router = useRouter();
  const { user, loading } = useAuthGuard({ requiredRoles: ['CUSTOMER'] });
  const [stats, setStats] = useState({ new: 0, booking: 0, active: 0, completed: 0 });
  const [catalogTotal, setCatalogTotal] = useState(0);
  const [recentActivities, setRecentActivities] = useState([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  const customerName = useMemo(() => {
    if (!user) return 'Customer';
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');
    return fullName || user.email || 'Customer';
  }, [user]);

  const activityStatusMap = {
    QUOTE_REQUESTED: { status: 'pending', icon: Clock, label: 'Quote requested' },
    AWAITING_CONFIRMATION: { status: 'pending', icon: Clock, label: 'Awaiting confirmation' },
    JOB_CONFIRMED: { status: 'info', icon: AlertCircle, label: 'Job confirmed' },
    ON_ROUTE: { status: 'info', icon: AlertCircle, label: 'On route' },
    ON_HIRE: { status: 'success', icon: CheckCircle, label: 'On hire' },
    OFF_HIRED: { status: 'success', icon: CheckCircle, label: 'Off-hired' },
    PICKUP_SCHEDULED: { status: 'info', icon: AlertCircle, label: 'Pickup scheduled' },
    JOB_COMPLETED: { status: 'success', icon: CheckCircle, label: 'Completed' },
    CANCELLED: { status: 'info', icon: AlertCircle, label: 'Cancelled' },
  };

  useEffect(() => {
    if (loading) return;

    const loadStats = async () => {
      setIsLoadingStats(true);
      try {
        const tabs = ['new', 'booking', 'active', 'completed'];
        const [newBookings, bookingBookings, activeBookings, completedBookings, catalogResponse] =
          await Promise.all([
            apiRequest('/bookings/mine?tab=new'),
            apiRequest('/bookings/mine?tab=booking'),
            apiRequest('/bookings/mine?tab=active'),
            apiRequest('/bookings/mine?tab=completed'),
            apiRequest('/products/catalog?limit=1'),
          ]);

        const nextStats = {
          new: newBookings?.bookings?.length || 0,
          booking: bookingBookings?.bookings?.length || 0,
          active: activeBookings?.bookings?.length || 0,
          completed: completedBookings?.bookings?.length || 0,
        };

        setStats(nextStats);
        setCatalogTotal(catalogResponse?.total || 0);

        const recent = [
          ...(newBookings?.bookings || []),
          ...(bookingBookings?.bookings || []),
          ...(activeBookings?.bookings || []),
          ...(completedBookings?.bookings || []),
        ]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 6)
          .map((booking) => {
            const firstItem = booking.items?.[0];
            const statusInfo = activityStatusMap[booking.fulfillmentStatus] || {
              status: 'info',
              icon: AlertCircle,
              label: booking.fulfillmentStatus || 'Update',
            };
            const title = firstItem?.titleSnapshot || 'Booking update';
            const details = formatDateRange(booking.startDate, booking.endDate);
            return {
              id: booking._id,
              action: title,
              details: details || booking.bookingNo,
              time: statusInfo.label,
              status: statusInfo.status,
              icon: statusInfo.icon,
            };
          });

        setRecentActivities(recent);
      } catch (error) {
        setStats({ new: 0, booking: 0, active: 0, completed: 0 });
      } finally {
        setIsLoadingStats(false);
      }
    };

    loadStats();
  }, [loading]);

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
                Hello, {customerName}
              </h1>
              <p className="text-gray-600" style={{ fontSize: '18px' }}>
                What would you like to do today?
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative p-2.5 border border-gray-300 rounded-lg hover:border-black transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-xs rounded-full flex items-center justify-center">
                  3
                </span>
              </button>
              <Link
                href="/dashboard/customer/quotes"
                className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 rounded-lg hover:border-black transition-colors"
              >
                <FileText className="w-5 h-5" />
                <span>Quotes</span>
              </Link>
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
            {/* 1. Your Jobs */}
            <Link href="/dashboard/customer/jobs">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-yellow-400 hover:shadow-2xl transition-all cursor-pointer group h-full"
                whileHover={{ y: -8 }}
              >
                <div className="flex flex-col h-full">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-3 bg-yellow-100 rounded-xl group-hover:bg-yellow-400 transition-colors">
                      <Briefcase className="w-7 h-7 text-yellow-600 group-hover:text-black transition-colors" />
                    </div>
                    <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-black group-hover:translate-x-1 transition-all" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-black mb-2 text-2xl">Your Jobs</h3>
                    <p className="text-gray-600 text-sm mb-3">View and manage all your past, present and future equipment hires</p>
                  </div>
                  <div className="flex items-center gap-4 pt-3 border-t border-gray-200">
                    <div className="text-center">
                      <p className="text-2xl text-black mb-1">{isLoadingStats ? '...' : stats.active}</p>
                      <p className="text-xs text-gray-500">Active</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl text-black mb-1">{isLoadingStats ? '...' : stats.booking}</p>
                      <p className="text-xs text-gray-500">Upcoming</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl text-black mb-1">{isLoadingStats ? '...' : stats.completed}</p>
                      <p className="text-xs text-gray-500">Completed</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>

            {/* 2. Price List */}
            <Link href="/dashboard/customer/price-list">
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
                      <DollarSign className="w-7 h-7 text-green-600 group-hover:text-black transition-colors" />
                    </div>
                    <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-black group-hover:translate-x-1 transition-all" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-black mb-2 text-2xl">Price List</h3>
                    <p className="text-gray-600 text-sm mb-3">Browse our complete catalogue of equipment with transparent pricing</p>
                  </div>
                  <div className="flex items-center gap-4 pt-3 border-t border-gray-200">
                    <div className="text-center">
                      <p className="text-2xl text-black mb-1">{isLoadingStats ? '...' : catalogTotal}</p>
                      <p className="text-xs text-gray-500">Items</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl text-black mb-1">6</p>
                      <p className="text-xs text-gray-500">Categories</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl text-black mb-1">24/7</p>
                      <p className="text-xs text-gray-500">Availability</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>

            {/* 3. Profile */}
            <Link href="/dashboard/customer/profile">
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
                      <User className="w-7 h-7 text-blue-600 group-hover:text-black transition-colors" />
                    </div>
                    <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-black group-hover:translate-x-1 transition-all" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-black mb-2 text-2xl">Profile</h3>
                    <p className="text-gray-600 text-sm mb-3">Manage your account settings, payment methods and preferences</p>
                  </div>
                  <div className="flex items-center gap-4 pt-3 border-t border-gray-200">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <p className="text-xs text-gray-500">Profile Complete</p>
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

        {/* Recent Activity Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-white border border-gray-200 rounded-xl p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-orange-100 rounded-xl">
                <Activity className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <h2 className="text-black text-2xl">Recent Activity</h2>
                <p className="text-gray-600 text-sm">Your latest actions and updates</p>
              </div>
            </div>
            <Link
              href="/dashboard/customer/quotes"
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-black border border-gray-200 rounded-lg hover:border-black transition-colors"
            >
              <span className="text-sm">View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentActivities.map((activity, index) => {
              const Icon = activity.icon;
              return (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.5 + index * 0.05 }}
                  className="group p-4 border border-gray-200 rounded-xl hover:border-gray-400 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-2.5 rounded-xl flex-shrink-0 transition-colors ${
                      activity.status === 'success' ? 'bg-green-100 group-hover:bg-green-200' :
                      activity.status === 'pending' ? 'bg-yellow-100 group-hover:bg-yellow-200' :
                      activity.status === 'info' ? 'bg-blue-100 group-hover:bg-blue-200' :
                      'bg-gray-100 group-hover:bg-gray-200'
                    }`}>
                      <Icon className={`w-5 h-5 ${
                        activity.status === 'success' ? 'text-green-600' :
                        activity.status === 'pending' ? 'text-yellow-600' :
                        activity.status === 'info' ? 'text-blue-600' :
                        'text-gray-600'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-black mb-1">{activity.action}</p>
                      <p className="text-gray-600 text-sm">{activity.details}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-sm text-gray-500 whitespace-nowrap">{activity.time}</span>
                      {activity.status === 'success' && (
                        <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs rounded-full">Completed</span>
                      )}
                      {activity.status === 'pending' && (
                        <span className="px-2.5 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">Pending</span>
                      )}
                      {activity.status === 'info' && (
                        <span className="px-2.5 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">New</span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
