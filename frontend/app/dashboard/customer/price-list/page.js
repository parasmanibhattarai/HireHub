"use client";

import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { ArrowLeft, Search, DollarSign } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { apiRequest } from '../../../../lib/api';
import { formatCurrency } from '../../../../lib/formatters';
import { useAuthGuard } from '../../../../lib/useAuth';

export default function CustomerPriceList() {
  useAuthGuard({ requiredRoles: ['CUSTOMER'] });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [equipment, setEquipment] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [quoteMessage, setQuoteMessage] = useState('');
  const [quoteLoadingId, setQuoteLoadingId] = useState(null);

  useEffect(() => {
    const loadCatalog = async () => {
      setIsLoading(true);
      setErrorMessage('');
      setQuoteMessage('');
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set('search', searchQuery.trim());
        if (selectedCategory !== 'all') params.set('category', selectedCategory);
        params.set('limit', '30');
        const response = await apiRequest(`/products/catalog?${params.toString()}`);
        setEquipment(response?.items || []);
      } catch (error) {
        setErrorMessage(error?.message || 'Unable to load catalog.');
        setEquipment([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadCatalog();
  }, [searchQuery, selectedCategory]);

  const handleQuoteRequest = async (productId) => {
    setQuoteLoadingId(productId);
    setQuoteMessage('');
    try {
      await apiRequest('/quotes/request', {
        method: 'POST',
        body: JSON.stringify({ productId }),
      });
      setQuoteMessage('Quote request sent. We will notify you once suppliers respond.');
    } catch (error) {
      setQuoteMessage(error?.message || 'Unable to request quote.');
    } finally {
      setQuoteLoadingId(null);
    }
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
          <h1 className="text-black mb-2">Price List</h1>
          <p className="text-gray-600" style={{ fontSize: '20px' }}>
            Browse all equipment and rental rates
          </p>
        </motion.div>

        {/* Search and Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-lg p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search equipment..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
            >
              <option value="all">All Equipment</option>
              <option value="Construction">Construction</option>
              <option value="Access">Access</option>
              <option value="Traffic Management">Traffic Management</option>
              <option value="Power & Lighting">Power & Lighting</option>
              <option value="Material Handling">Material Handling</option>
            </select>
          </div>
        </motion.div>

        {errorMessage && (
          <div className="mb-6 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {quoteMessage && (
          <div className="mb-6 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700">
            {quoteMessage}
          </div>
        )}

        {isLoading && (
          <div className="mb-6 text-sm text-gray-500">Loading equipment...</div>
        )}

        {/* Equipment Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {equipment.map((item, index) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.05 }}
              className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:border-gray-400 hover:shadow-lg transition-all"
            >
              {/* Equipment Image */}
              <div className="h-48 bg-gray-100 overflow-hidden relative">
                <Image
                  src={item.images?.[0] || '/images/related-excavator.jpg'}
                  alt={item.title}
                  fill
                  className="object-cover hover:scale-110 transition-transform duration-300"
                />
              </div>

              {/* Equipment Details */}
              <div className="p-6">
                <div className="mb-4">
                  <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full mb-2">
                    {item.category}
                  </span>
                  <h3 className="text-black mb-2">{item.title}</h3>
                  <p className="text-gray-600 text-sm">{item.description || 'No description provided.'}</p>
                </div>

                {/* Pricing */}
                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Estimated Daily Rate:</span>
                    <span className="text-black">{formatCurrency(item.pricing?.dailyRate)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Estimated Weekly Rate:</span>
                    <span className="text-black">{formatCurrency(item.pricing?.weeklyRate)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Estimated Monthly Rate:</span>
                    <span className="text-black">{formatCurrency(item.pricing?.monthlyRate)}</span>
                  </div>
                </div>

                {/* Action Button */}
                <button
                  onClick={() => handleQuoteRequest(item._id)}
                  disabled={quoteLoadingId === item._id}
                  className={`w-full mt-4 px-4 py-3 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                    quoteLoadingId === item._id
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-yellow-400 text-black hover:bg-yellow-500'
                  }`}
                >
                  <DollarSign className="w-4 h-4" />
                  {quoteLoadingId === item._id ? 'Sending...' : 'Request Quote'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {!isLoading && equipment.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white border border-gray-200 rounded-lg p-12 text-center"
          >
            <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No equipment found matching your search</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              Clear Filters
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
