"use client";

import { motion } from 'motion/react';
import { useState, useEffect, useMemo } from 'react';
import { Package, Calendar, MapPin, ArrowLeft, RefreshCw, ChevronDown, FileText, DollarSign, XCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { apiRequest } from '../../../../lib/api';
import { formatCurrency, formatDateRange } from '../../../../lib/formatters';
import { useAuthGuard } from '../../../../lib/useAuth';

export default function CustomerJobs() {
  const { loading } = useAuthGuard({ requiredRoles: ['CUSTOMER'] });
  const [activeTab, setActiveTab] = useState('new');
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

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

  const tabs = [
    { id: 'new', label: 'New Requests' },
    { id: 'booking', label: 'Upcoming' },
    { id: 'active', label: 'On Hire' },
    { id: 'completed', label: 'Completed' },
  ];

  const currentJobs = useMemo(() => jobs, [jobs]);
  const activeTabLabel = useMemo(() => {
    const match = tabs.find((tab) => tab.id === activeTab);
    return match?.label?.toLowerCase() || activeTab;
  }, [activeTab, tabs]);

  useEffect(() => {
    if (loading) return;

    const loadJobs = async () => {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const response = await apiRequest(`/bookings/mine?tab=${activeTab}`);
        const mapped = (response?.bookings || []).map((booking) => {
          const firstItem = booking.items?.[0];
          const site = booking.site || {};
          return {
            id: booking._id,
            bookingNo: booking.bookingNo,
            name: firstItem?.titleSnapshot || 'Booking',
            items: booking.items || [],
            startDate: booking.startDate,
            endDate: booking.endDate,
            location: [site.suburb, site.state].filter(Boolean).join(', '),
            address: site.address || 'Site address',
            status: booking.fulfillmentStatus,
            paymentStatus: booking.paymentStatus,
            total: booking.finalTotal ?? booking.estimatedTotal,
            invoiceId: booking.invoiceId,
            image: firstItem?.image || '/images/related-excavator.jpg',
          };
        });
        setJobs(mapped);
      } catch (error) {
        setErrorMessage(error?.message || 'Unable to load bookings.');
        setJobs([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadJobs();
  }, [activeTab, loading]);

  // Group jobs by address
  const groupedByAddress = currentJobs.reduce((acc, job) => {
    const address = job.address || 'Site address';
    if (!acc[address]) {
      acc[address] = [];
    }
    acc[address].push(job);
    return acc;
  }, {});

  // Initialize all addresses as expanded by default
  const allAddresses = Object.keys(groupedByAddress);
  const [expandedAddresses, setExpandedAddresses] = useState(new Set(allAddresses));

  // Update expanded addresses when tab changes
  useEffect(() => {
    const newAddresses = Object.keys(currentJobs.reduce((acc, job) => {
      const address = job.address || 'Site address';
      if (!acc[address]) acc[address] = [];
      acc[address].push(job);
      return acc;
    }, {}));
    setExpandedAddresses(new Set(newAddresses));
  }, [activeTab, currentJobs]);

  const handleCancel = async (bookingId) => {
    try {
      await apiRequest(`/bookings/${bookingId}/cancel`, { method: 'POST' });
      const response = await apiRequest(`/bookings/mine?tab=${activeTab}`);
      setJobs((response?.bookings || []).map((booking) => ({
        id: booking._id,
        bookingNo: booking.bookingNo,
        name: booking.items?.[0]?.titleSnapshot || 'Booking',
        items: booking.items || [],
        startDate: booking.startDate,
        endDate: booking.endDate,
        location: [booking.site?.suburb, booking.site?.state].filter(Boolean).join(', '),
        address: booking.site?.address || 'Site address',
        status: booking.fulfillmentStatus,
        paymentStatus: booking.paymentStatus,
        total: booking.finalTotal ?? booking.estimatedTotal,
        invoiceId: booking.invoiceId,
        image: booking.items?.[0]?.image || '/images/related-excavator.jpg',
      })));
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to cancel booking.');
    }
  };

  const handleOffHire = async (bookingId) => {
    try {
      await apiRequest(`/bookings/${bookingId}/off-hire`, {
        method: 'POST',
        body: JSON.stringify({ note: 'Customer marked off-hire.' }),
      });
      const response = await apiRequest(`/bookings/mine?tab=${activeTab}`);
      setJobs((response?.bookings || []).map((booking) => ({
        id: booking._id,
        bookingNo: booking.bookingNo,
        name: booking.items?.[0]?.titleSnapshot || 'Booking',
        items: booking.items || [],
        startDate: booking.startDate,
        endDate: booking.endDate,
        location: [booking.site?.suburb, booking.site?.state].filter(Boolean).join(', '),
        address: booking.site?.address || 'Site address',
        status: booking.fulfillmentStatus,
        paymentStatus: booking.paymentStatus,
        total: booking.finalTotal ?? booking.estimatedTotal,
        invoiceId: booking.invoiceId,
        image: booking.items?.[0]?.image || '/images/related-excavator.jpg',
      })));
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to mark off-hire.');
    }
  };

  const handleInvoice = async (bookingId) => {
    try {
      const invoiceResponse = await apiRequest(`/invoices/booking/${bookingId}`);
      if (invoiceResponse?.invoice?.pdfUrl) {
        window.open(invoiceResponse.invoice.pdfUrl, '_blank');
        return;
      }
      const generated = await apiRequest(`/invoices/booking/${bookingId}/generate-pdf`, { method: 'POST' });
      if (generated?.invoice?.pdfUrl) {
        window.open(generated.invoice.pdfUrl, '_blank');
      }
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to open invoice.');
    }
  };

  const toggleAddress = (address) => {
    const newExpanded = new Set(expandedAddresses);
    if (newExpanded.has(address)) {
      newExpanded.delete(address);
    } else {
      newExpanded.add(address);
    }
    setExpandedAddresses(newExpanded);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24">
      <div className="max-w-[1600px] mx-auto px-16 py-12">
        {/* Back Button */}
        <Link href="/dashboard/customer">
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
          <h1 className="text-black mb-2">Your Jobs</h1>
          <p className="text-gray-600" style={{ fontSize: '20px' }}>
            Manage your equipment hire bookings
          </p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex flex-wrap gap-4 mb-8 border-b border-gray-200"
        >
          {tabs.map((tab) => (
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

        {errorMessage && (
          <div className="mb-6 flex items-center gap-3 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {isLoading && (
          <div className="mb-6 text-sm text-gray-500">Loading bookings...</div>
        )}

        {/* Jobs Grouped by Address */}
        <div className="space-y-8">
          {Object.entries(groupedByAddress).map(([address, addressJobs], addressIndex) => (
            <motion.div
              key={address}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 + addressIndex * 0.1 }}
            >
              {/* Address Header */}
              <button
                className="flex items-center gap-3 mb-4 w-full hover:bg-gray-50 p-3 rounded-lg transition-colors cursor-pointer"
                onClick={() => toggleAddress(address)}
              >
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <MapPin className="w-5 h-5 text-yellow-700" />
                </div>
                <div className="flex-1 text-left">
                  <h2 className="text-black text-xl">{address}</h2>
                  <p className="text-gray-600 text-sm">{addressJobs.length} {addressJobs.length === 1 ? 'item' : 'items'} at this location</p>
                </div>
                <div className="p-2 bg-gray-100 rounded-lg">
                  <ChevronDown
                    className="w-6 h-6 text-black transition-transform"
                    style={{
                      transform: expandedAddresses.has(address) ? 'rotate(180deg)' : 'rotate(0deg)'
                    }}
                  />
                </div>
              </button>

              {/* Jobs at this address */}
              <div
                className="space-y-4 ml-0"
                style={{
                  maxHeight: expandedAddresses.has(address) ? 'none' : '0',
                  overflow: 'hidden',
                  transition: 'max-height 0.3s ease-in-out'
                }}
              >
                {addressJobs.map((job, jobIndex) => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 + addressIndex * 0.1 + jobIndex * 0.05 }}
                    className="bg-white border border-gray-200 rounded-lg p-6 hover:border-gray-400 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-start gap-6">
                      {/* Equipment Image */}
                      <div className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                        <Image
                          src={job.image}
                          alt={job.name}
                          fill
                          className="object-cover"
                        />
                      </div>

                      {/* Job Details */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-black mb-1 text-xl">{job.name}</h3>
                            <p className="text-gray-600 mb-2">Booking {job.bookingNo}</p>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>{formatDateRange(job.startDate, job.endDate)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`inline-block px-3 py-1 rounded-lg text-sm mb-2 ${
                              job.status === 'ON_HIRE'
                                ? 'bg-yellow-400 text-black'
                                : ['JOB_CONFIRMED', 'ON_ROUTE'].includes(job.status)
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-200 text-gray-700'
                            }`}>
                              {statusLabels[job.status] || job.status}
                            </span>
                            <p className="text-gray-900 mt-2 mb-2">{formatCurrency(job.total)}</p>
                            {job.invoiceId ? (
                              <button
                                onClick={() => handleInvoice(job.id)}
                                className="flex items-center justify-end gap-1 text-gray-600 hover:text-black transition-colors"
                              >
                                <FileText className="w-4 h-4" />
                                <span className="text-xs">Invoice</span>
                              </button>
                            ) : (
                              <span className="text-xs text-gray-400">Invoice pending</span>
                            )}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-3">
                          {['QUOTE_REQUESTED', 'AWAITING_CONFIRMATION', 'JOB_CONFIRMED'].includes(job.status) && (
                            <button
                              onClick={() => handleCancel(job.id)}
                              className="flex items-center gap-2 px-6 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                            >
                              <XCircle className="w-4 h-4" />
                              Cancel Request
                            </button>
                          )}
                          {job.status === 'ON_HIRE' && (
                            <button
                              onClick={() => handleOffHire(job.id)}
                              className="flex items-center gap-2 px-6 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 transition-colors"
                            >
                              <RefreshCw className="w-4 h-4" />
                              Off-Hire
                            </button>
                          )}
                          <span className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm ${
                            job.paymentStatus === 'PAID'
                              ? 'bg-green-100 text-green-700'
                              : job.paymentStatus === 'PARTIAL'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            <DollarSign className="w-4 h-4" />
                            {job.paymentStatus || 'UNPAID'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {!isLoading && currentJobs.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white border border-gray-200 rounded-lg p-12 text-center"
          >
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No {activeTabLabel} jobs found</p>
            <Link href="/categories">
              <button className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors">
                Browse Equipment
              </button>
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}
