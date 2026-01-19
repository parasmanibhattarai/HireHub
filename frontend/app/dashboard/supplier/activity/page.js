"use client";

import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect, useRef } from 'react';
import { Package, Calendar, MapPin, ArrowLeft, Camera, CheckCircle, Truck, Clock, Users, ChevronDown, X, Check, XCircle, ChevronUp, Building2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { apiRequest } from '../../../../lib/api';
import { formatCurrency, formatDate } from '../../../../lib/formatters';
import { useAuthGuard } from '../../../../lib/useAuth';

export default function SupplierActivity() {
  const { loading } = useAuthGuard({ requiredRoles: ['SUPPLIER_ADMIN'] });
  const [activeTab, setActiveTab] = useState('newJobs');
  const [selectedJob, setSelectedJob] = useState(null);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [declineJobId, setDeclineJobId] = useState(null);
  const [declineReason, setDeclineReason] = useState('');
  const [declineOtherText, setDeclineOtherText] = useState('');
  const jobRefs = useRef([]);
  const [showProofModal, setShowProofModal] = useState(false);
  const [selectedProofJobId, setSelectedProofJobId] = useState(null);
  const [filterType, setFilterType] = useState('date');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [jobs, setJobs] = useState({
    newJobs: [],
    booking: [],
    onHire: [],
    completed: [],
  });

  const statusLabels = {
    QUOTE_REQUESTED: 'Quote requested',
    AWAITING_CONFIRMATION: 'Awaiting confirmation',
    JOB_CONFIRMED: 'Job confirmed',
    ON_ROUTE: 'On route',
    ON_HIRE: 'On hire',
    OFF_HIRED: 'Off-hired',
    PICKUP_SCHEDULED: 'Pickup scheduled',
    JOB_COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  };

  const nextStatusMap = {
    QUOTE_REQUESTED: 'AWAITING_CONFIRMATION',
    AWAITING_CONFIRMATION: 'JOB_CONFIRMED',
    JOB_CONFIRMED: 'ON_ROUTE',
    ON_ROUTE: 'ON_HIRE',
    ON_HIRE: 'OFF_HIRED',
    OFF_HIRED: 'PICKUP_SCHEDULED',
    PICKUP_SCHEDULED: 'JOB_COMPLETED',
  };

  const mapBookingToJob = (booking) => {
    const site = booking.site || {};
    const firstItem = booking.items?.[0];
    const dailyRate = firstItem?.pricingSnapshot?.dailyRate || 0;
    const startDate = formatDate(booking.startDate);
    const endDate = formatDate(booking.endDate);
    const durationMs = new Date(booking.endDate) - new Date(booking.startDate);
    const durationDays = durationMs ? Math.max(1, Math.ceil(durationMs / (1000 * 60 * 60 * 24)) + 1) : null;
    return {
      id: booking._id,
      name: firstItem?.titleSnapshot || 'Booking',
      customer: 'Customer',
      customerPhone: '',
      customerEmail: '',
      startDate,
      endDate,
      location: [site.suburb, site.state].filter(Boolean).join(', '),
      address: site.address || 'Site address',
      status: booking.fulfillmentStatus,
      price: formatCurrency(dailyRate),
      duration: durationDays ? `${durationDays} days` : '',
      totalValue: formatCurrency(booking.estimatedTotal),
      specialRequirements: booking.note || '',
      deliveryInstructions: '',
      image: firstItem?.image || '/images/related-excavator.jpg',
      hasProofImage: false,
    };
  };

  const loadBookings = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await apiRequest('/bookings/supplier');
      const bookings = response?.bookings || [];
      const grouped = { newJobs: [], booking: [], onHire: [], completed: [] };
      bookings.forEach((booking) => {
        const job = mapBookingToJob(booking);
        if (['QUOTE_REQUESTED', 'AWAITING_CONFIRMATION'].includes(booking.fulfillmentStatus)) {
          grouped.newJobs.push(job);
        } else if (['JOB_CONFIRMED', 'ON_ROUTE'].includes(booking.fulfillmentStatus)) {
          grouped.booking.push(job);
        } else if (['ON_HIRE', 'OFF_HIRED', 'PICKUP_SCHEDULED'].includes(booking.fulfillmentStatus)) {
          grouped.onHire.push(job);
        } else {
          grouped.completed.push(job);
        }
      });
      setJobs(grouped);
      if (!selectedJob) {
        const initial = grouped.newJobs[0] || grouped.booking[0] || grouped.onHire[0] || grouped.completed[0];
        setSelectedJob(initial?.id || null);
      }
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to load bookings.');
      setJobs({ newJobs: [], booking: [], onHire: [], completed: [] });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (loading) return;
    loadBookings();
  }, [loading]);

  const handleDeclineClick = (jobId) => {
    setDeclineJobId(jobId);
    setShowDeclineModal(true);
    setDeclineReason('');
    setDeclineOtherText('');
  };

  const updateBookingStatus = async (jobId, status, note) => {
    try {
      await apiRequest(`/bookings/supplier/${jobId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, note }),
      });
      await loadBookings();
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to update booking status.');
    }
  };

  const handleDeclineSubmit = async () => {
    if (!declineReason) {
      alert('Please select a reason for declining');
      return;
    }
    if (declineReason === 'other' && !declineOtherText.trim()) {
      alert('Please provide details for declining');
      return;
    }
    const note = declineReason === 'other' ? declineOtherText : declineReason;
    await updateBookingStatus(declineJobId, 'CANCELLED', note);
    setShowDeclineModal(false);
    setDeclineJobId(null);
    setDeclineReason('');
    setDeclineOtherText('');
  };

  const handleAccept = (jobId) => {
    const job = jobs.newJobs.find((item) => item.id === jobId);
    if (!job) return;
    const nextStatus = nextStatusMap[job.status];
    if (nextStatus) {
      updateBookingStatus(jobId, nextStatus, 'Supplier accepted request');
      setActiveTab('booking');
    }
  };

  const handleEnRoute = (jobId) => {
    const job = jobs.booking.find((item) => item.id === jobId);
    if (!job || job.status !== 'JOB_CONFIRMED') return;
    updateBookingStatus(jobId, 'ON_ROUTE', 'Marked en-route');
  };

  const handleUploadProof = (jobId) => {
    const job = jobs.booking.find((item) => item.id === jobId);
    if (!job || job.status !== 'ON_ROUTE') return;
    updateBookingStatus(jobId, 'ON_HIRE', 'Marked on-hire');
    setShowProofModal(false);
    setActiveTab('onHire');
  };

  const handleMarkCompleted = (jobId) => {
    const job = jobs.onHire.find((item) => item.id === jobId);
    if (!job) return;
    const nextStatus = nextStatusMap[job.status];
    if (nextStatus) {
      updateBookingStatus(jobId, nextStatus, 'Marked complete');
      setActiveTab('completed');
    }
  };

  const currentJobs = jobs[activeTab];

  useEffect(() => {
    if (!currentJobs.length) {
      setSelectedJob(null);
      return;
    }
    if (!currentJobs.find((job) => job.id === selectedJob)) {
      setSelectedJob(currentJobs[0].id);
    }
  }, [activeTab, currentJobs, selectedJob]);
  
  const groupedByAddress = currentJobs.reduce((acc, job) => {
    const address = job.address || 'Site address';
    if (!acc[address]) acc[address] = [];
    acc[address].push(job);
    return acc;
  }, {});

  const groupedByDate = currentJobs.reduce((acc, job) => {
    const date = job.startDate || 'Hire date';
    if (!acc[date]) acc[date] = [];
    acc[date].push(job);
    return acc;
  }, {});

  const groupedJobs = filterType === 'date' ? groupedByDate : groupedByAddress;
  const allGroups = Object.keys(groupedJobs);
  const [expandedGroups, setExpandedGroups] = useState(new Set(allGroups));

  useEffect(() => {
    const groups = Object.keys(filterType === 'date' ? groupedByDate : groupedByAddress);
    setExpandedGroups(new Set(groups));
  }, [activeTab, filterType, currentJobs]);

  const toggleGroup = (group) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(group)) {
      newExpanded.delete(group);
    } else {
      newExpanded.add(group);
    }
    setExpandedGroups(newExpanded);
  };

  const currentJob = currentJobs.find(job => job.id === selectedJob) || currentJobs[0];

  const getStatusColor = (status) => {
    switch (status) {
      case 'QUOTE_REQUESTED':
      case 'AWAITING_CONFIRMATION':
        return 'bg-orange-100 text-orange-700';
      case 'JOB_CONFIRMED':
        return 'bg-yellow-100 text-yellow-700';
      case 'ON_ROUTE':
        return 'bg-purple-100 text-purple-700';
      case 'ON_HIRE':
        return 'bg-green-100 text-green-700';
      case 'OFF_HIRED':
        return 'bg-red-100 text-red-700';
      case 'PICKUP_SCHEDULED':
        return 'bg-indigo-100 text-indigo-700';
      case 'JOB_COMPLETED':
      case 'CANCELLED':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24">
      <div className="max-w-[1600px] mx-auto px-16 py-12">
        {/* Back Button */}
        <Link href="/dashboard/supplier">
          <motion.button
            className="flex items-center gap-2 mb-8 text-gray-600 hover:text-black transition-colors"
            whileHover={{ x: -5 }}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </motion.button>
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-black mb-2">Your Activity</h1>
          <p className="text-gray-600" style={{ fontSize: '20px' }}>
            Manage your equipment hire orders
          </p>
        </motion.div>

        {errorMessage && (
          <div className="mb-6 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {isLoading && (
          <div className="mb-6 text-sm text-gray-500">Loading bookings...</div>
        )}

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex gap-4 mb-8 border-b border-gray-200"
        >
          {[
            { id: 'newJobs', label: 'New Requests' },
            { id: 'booking', label: 'Upcoming' },
            { id: 'onHire', label: 'On Hire' },
            { id: 'completed', label: 'Completed' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 transition-all ${
                activeTab === tab.id
                  ? 'border-b-2 border-black text-black'
                  : 'text-gray-500 hover:text-black'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </motion.div>

        {/* New Jobs Tab - Special Layout */}
        {activeTab === 'newJobs' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Job List */}
            <div className="space-y-4">
              {jobs.newJobs.map((job, index) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                  onClick={() => setSelectedJob(job.id)}
                  className={`bg-white border-2 rounded-lg p-6 hover:shadow-lg transition-all cursor-pointer ${
                    selectedJob === job.id ? 'border-yellow-400' : 'border-gray-200 hover:border-gray-400'
                  }`}
                  ref={el => jobRefs.current[index] = el}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <h3 className="text-black text-lg">{job.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs ${getStatusColor(job.status)}`}>
                        {statusLabels[job.status] || job.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-gray-500 text-xs">Suburb</p>
                        <p className="text-black">{job.location}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Total Price (Est.)</p>
                        <p className="text-black">{job.totalValue}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Start Date</p>
                        <p className="text-black">{job.startDate}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">End Date</p>
                        <p className="text-black">{job.endDate}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Right Column - Job Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white border border-gray-200 rounded-xl p-8 sticky top-24 h-fit"
            >
              {(() => {
                const currentNewJob = jobs.newJobs.find(job => job.id === selectedJob) || jobs.newJobs[0];
                if (!currentNewJob) return <p>No jobs available</p>;
                return (
                  <>
                    <h2 className="text-black mb-6 text-2xl">Job Details</h2>
                    <div className="mb-6">
                      <div className="h-64 bg-gray-100 rounded-lg overflow-hidden relative">
                        <Image src={currentNewJob.image} alt={currentNewJob.name} fill className="object-cover" />
                      </div>
                    </div>
                    <div className="space-y-4 mb-6">
                      <div>
                        <h3 className="text-black text-xl mb-1">{currentNewJob.name}</h3>
                        <p className="text-gray-600">{currentNewJob.customer}</p>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <Users className="w-5 h-5 text-gray-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs text-gray-500">Customer Contact</p>
                            <p className="text-black">{currentNewJob.customerPhone}</p>
                            <p className="text-black text-sm">{currentNewJob.customerEmail}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Calendar className="w-5 h-5 text-gray-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs text-gray-500">Hire Period</p>
                            <p className="text-black">{currentNewJob.startDate} - {currentNewJob.endDate}</p>
                            <p className="text-gray-600 text-sm">{currentNewJob.duration}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs text-gray-500">Delivery Location</p>
                            <p className="text-black">{currentNewJob.address}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Package className="w-5 h-5 text-gray-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs text-gray-500">Total Value (Est.)</p>
                            <p className="text-black text-2xl">{currentNewJob.totalValue}</p>
                            <p className="text-gray-600 text-sm">{currentNewJob.price} per day (Est.)</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    {currentNewJob.specialRequirements && (
                      <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-xs text-yellow-700 mb-1">Special Requirements</p>
                        <p className="text-black text-sm">{currentNewJob.specialRequirements}</p>
                      </div>
                    )}
                    {currentNewJob.deliveryInstructions && (
                      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-xs text-blue-700 mb-1">Delivery Instructions</p>
                        <p className="text-black text-sm">{currentNewJob.deliveryInstructions}</p>
                      </div>
                    )}
                    <div className="flex gap-3">
                      <button 
                        onClick={() => handleAccept(currentNewJob.id)}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                      >
                        <Check className="w-5 h-5" />
                        Accept
                      </button>
                      <button 
                        onClick={() => handleDeclineClick(currentNewJob.id)}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                      >
                        <XCircle className="w-5 h-5" />
                        Decline
                      </button>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </div>
        )}

        {/* Other Tabs - Original Layout */}
        {activeTab !== 'newJobs' && (
          <>
            {/* Filter Toggle */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex items-center gap-3 mb-6"
            >
              <span className="text-gray-600">Filter by:</span>
              <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                <button
                  onClick={() => setFilterType('date')}
                  className={`px-6 py-2 rounded-lg transition-all ${
                    filterType === 'date' ? 'bg-white text-black shadow-sm' : 'text-gray-600 hover:text-black'
                  }`}
                >
                  Date
                </button>
                <button
                  onClick={() => setFilterType('address')}
                  className={`px-6 py-2 rounded-lg transition-all ${
                    filterType === 'address' ? 'bg-white text-black shadow-sm' : 'text-gray-600 hover:text-black'
                  }`}
                >
                  Address
                </button>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div className="space-y-8">
                {Object.entries(groupedJobs).map(([group, groupJobs], groupIndex) => (
                  <motion.div
                    key={group}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 + groupIndex * 0.1 }}
                  >
                    <button
                      className="flex items-center gap-3 mb-4 w-full hover:bg-gray-50 p-3 rounded-lg transition-colors cursor-pointer"
                      onClick={() => toggleGroup(group)}
                    >
                      <div className="p-2 bg-yellow-100 rounded-lg">
                        {filterType === 'date' ? (
                          <Calendar className="w-5 h-5 text-yellow-700" />
                        ) : (
                          <Building2 className="w-5 h-5 text-yellow-700" />
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <h2 className="text-black text-xl">{group}</h2>
                        <p className="text-gray-600 text-sm">
                          {groupJobs.length} {groupJobs.length === 1 ? 'item' : 'items'}
                          {filterType === 'date' ? ' on this date' : ' at this location'}
                        </p>
                      </div>
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <ChevronDown
                          className="w-6 h-6 text-black transition-transform"
                          style={{ transform: expandedGroups.has(group) ? 'rotate(180deg)' : 'rotate(0deg)' }}
                        />
                      </div>
                    </button>

                    <div
                      className="space-y-4"
                      style={{
                        maxHeight: expandedGroups.has(group) ? 'none' : '0',
                        overflow: 'hidden',
                        transition: 'max-height 0.3s ease-in-out'
                      }}
                    >
                      {groupJobs.map((job, jobIndex) => (
                        <motion.div
                          key={job.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.4, delay: 0.3 + groupIndex * 0.1 + jobIndex * 0.05 }}
                          onClick={() => setSelectedJob(job.id)}
                          className={`bg-white border-2 rounded-lg p-6 hover:shadow-lg transition-all cursor-pointer ${
                            selectedJob === job.id ? 'border-yellow-400' : 'border-gray-200 hover:border-gray-400'
                          }`}
                        >
                          <div className="flex items-start gap-6">
                            <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                              <Image src={job.image} alt={job.name} fill className="object-cover" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h3 className="text-black mb-1 text-lg">{job.name}</h3>
                                  <p className="text-gray-600 text-sm mb-2">{job.customer}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs ${getStatusColor(job.status)}`}>
                                  {statusLabels[job.status] || job.status}
                                </span>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  <span>{job.startDate}</span>
                                </div>
                              </div>
                              <p className="text-black mt-2">{job.price}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Job Overview Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="bg-white border border-gray-200 rounded-xl p-8 sticky top-24 h-fit"
              >
                {currentJob && (
                  <>
                    <h2 className="text-black mb-6 text-2xl">Job Overview</h2>
                    <div className="mb-6">
                      <div className="h-64 bg-gray-100 rounded-lg overflow-hidden relative">
                        <Image src={currentJob.image} alt={currentJob.name} fill className="object-cover" />
                      </div>
                    </div>
                    <div className="space-y-4 mb-6">
                      <div>
                        <h3 className="text-black text-xl mb-1">{currentJob.name}</h3>
                        <p className="text-gray-600">{currentJob.customer}</p>
                      </div>

                      {activeTab === 'booking' && (
                        <div className="flex gap-3 mb-4">
                          <button 
                            onClick={() => handleEnRoute(currentJob.id)}
                            disabled={currentJob.status !== 'JOB_CONFIRMED'}
                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                              currentJob.status === 'JOB_CONFIRMED'
                                ? 'bg-purple-500 text-white hover:bg-purple-600'
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            }`}
                          >
                            <Truck className="w-5 h-5" />
                            En-route
                          </button>
                          <button 
                            onClick={() => {
                              setSelectedProofJobId(currentJob.id);
                              setShowProofModal(true);
                            }}
                            disabled={currentJob.status !== 'ON_ROUTE'}
                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                              currentJob.status === 'ON_ROUTE'
                                ? 'bg-green-500 text-white hover:bg-green-600'
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            }`}
                          >
                            <CheckCircle className="w-5 h-5" />
                            Delivered
                          </button>
                        </div>
                      )}

                      {activeTab === 'onHire' && (
                        <div className="flex gap-3 mb-4">
                          <button 
                            onClick={() => handleMarkCompleted(currentJob.id)}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                          >
                            <CheckCircle className="w-5 h-5" />
                            Advance Status
                          </button>
                        </div>
                      )}

                      <div className="flex items-center justify-between py-3 border-y border-gray-200">
                        <span className="text-gray-600">Status</span>
                        <span className={`px-4 py-2 rounded-full text-sm ${getStatusColor(currentJob.status)}`}>
                          {statusLabels[currentJob.status] || currentJob.status}
                        </span>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <Users className="w-5 h-5 text-gray-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs text-gray-500">Customer</p>
                            <p className="text-black">{currentJob.customer}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Calendar className="w-5 h-5 text-gray-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs text-gray-500">Duration</p>
                            <p className="text-black">{currentJob.startDate} - {currentJob.endDate}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs text-gray-500">Location</p>
                            <p className="text-black">{currentJob.address}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Package className="w-5 h-5 text-gray-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs text-gray-500">Total Value (Est.)</p>
                            <p className="text-black text-xl">{currentJob.price}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {activeTab !== 'booking' && (
                      <div className="border-t border-gray-200 pt-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-black">Proof of Delivery</h3>
                          {currentJob.hasProofImage && (
                            <span className="flex items-center gap-1 text-green-600 text-sm">
                              <CheckCircle className="w-4 h-4" />
                              Uploaded
                            </span>
                          )}
                        </div>
                        
                        {currentJob.hasProofImage ? (
                          <div className="space-y-3">
                            <div className="h-48 bg-gray-100 rounded-lg overflow-hidden relative">
                              <Image src={currentJob.image} alt="Proof of delivery" fill className="object-cover" />
                            </div>
                            <button className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:border-black transition-colors">
                              <Camera className="w-5 h-5" />
                              Replace Image
                            </button>
                          </div>
                        ) : (
                          <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 transition-colors">
                            <Camera className="w-5 h-5" />
                            Upload Proof Image
                          </button>
                        )}
                      </div>
                    )}

                    {activeTab !== 'booking' && (
                      <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
                        <button className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:border-black transition-colors">
                          Contact Customer
                        </button>
                        <button className="flex-1 px-4 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors">
                          Update Status
                        </button>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            </div>
          </>
        )}
      </div>

      {/* Decline Modal */}
      <AnimatePresence>
        {showDeclineModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40"
              onClick={() => setShowDeclineModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl p-8 shadow-2xl z-50 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-black text-2xl">Decline Job</h2>
                <button onClick={() => setShowDeclineModal(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="mb-6">
                <p className="text-gray-600 mb-4">Please select a reason for declining this job:</p>
                <div className="space-y-3">
                  {['noStock', 'noTransport', 'priceTooLow', 'other'].map((reason) => (
                    <label key={reason} className="flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="radio"
                        name="declineReason"
                        value={reason}
                        checked={declineReason === reason}
                        onChange={(e) => setDeclineReason(e.target.value)}
                        className="w-5 h-5 mt-1"
                      />
                      <div className="flex-1">
                        <span className="text-black block">
                          {reason === 'noStock' && 'No Stock Available'}
                          {reason === 'noTransport' && 'No Transport Available'}
                          {reason === 'priceTooLow' && 'Price Too Low'}
                          {reason === 'other' && 'Other'}
                        </span>
                        {reason === 'other' && declineReason === 'other' && (
                          <textarea
                            value={declineOtherText}
                            onChange={(e) => setDeclineOtherText(e.target.value)}
                            placeholder="Please provide details..."
                            className="w-full mt-2 p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black resize-none"
                            rows={3}
                          />
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowDeclineModal(false)} className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:border-black transition-colors">
                  Cancel
                </button>
                <button onClick={handleDeclineSubmit} className="flex-1 px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
                  Submit
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Proof of Delivery Modal */}
      <AnimatePresence>
        {showProofModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40"
              onClick={() => setShowProofModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl p-8 shadow-2xl z-50 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-black text-2xl">Proof of Delivery</h2>
                <button onClick={() => setShowProofModal(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="mb-6">
                <p className="text-gray-600 mb-4">Please upload a photo as proof of delivery:</p>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors cursor-pointer">
                  <Camera className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-1">Click to upload photo</p>
                  <p className="text-gray-400 text-sm">or drag and drop</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowProofModal(false)} className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:border-black transition-colors">
                  Cancel
                </button>
                <button onClick={() => handleUploadProof(selectedProofJobId)} className="flex-1 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
                  Upload
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
