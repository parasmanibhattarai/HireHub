"use client";

import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { apiRequest } from '../../../../lib/api';
import { formatCurrency } from '../../../../lib/formatters';
import { useAuthGuard } from '../../../../lib/useAuth';

export default function SupplierProducts() {
  useAuthGuard({ requiredRoles: ['SUPPLIER_ADMIN'] });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({ totalProducts: 0, totalStock: 0, availableToday: 0, onHire: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [formState, setFormState] = useState({
    title: '',
    category: 'Construction',
    stockTotal: 0,
    pricing: { dailyRate: 0, weeklyRate: 0, monthlyRate: 0 },
    description: '',
    status: 'ACTIVE',
  });
  const [editingProductId, setEditingProductId] = useState(null);

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchesSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  useEffect(() => {
    const loadProducts = async () => {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set('search', searchQuery.trim());
        if (selectedCategory !== 'all') params.set('category', selectedCategory);
        const [productsResponse, statsResponse] = await Promise.all([
          apiRequest(`/products/mine?${params.toString()}`),
          apiRequest('/products/stats'),
        ]);
        setProducts(productsResponse?.items || []);
        setStats(statsResponse?.stats || { totalProducts: 0, totalStock: 0, availableToday: 0, onHire: 0 });
      } catch (error) {
        setErrorMessage(error?.message || 'Unable to load products.');
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadProducts();
  }, [searchQuery, selectedCategory]);

  const openCreateModal = () => {
    setEditingProductId(null);
    setFormState({
      title: '',
      category: 'Construction',
      stockTotal: 0,
      pricing: { dailyRate: 0, weeklyRate: 0, monthlyRate: 0 },
      description: '',
      status: 'ACTIVE',
    });
    setShowAddModal(true);
  };

  const openEditModal = (product) => {
    setEditingProductId(product._id);
    setFormState({
      title: product.title || '',
      category: product.category || 'Construction',
      stockTotal: product.stockTotal || 0,
      pricing: {
        dailyRate: product.pricing?.dailyRate || 0,
        weeklyRate: product.pricing?.weeklyRate || 0,
        monthlyRate: product.pricing?.monthlyRate || 0,
      },
      description: product.description || '',
      status: product.status || 'ACTIVE',
    });
    setShowAddModal(true);
  };

  const handleSaveProduct = async () => {
    const payload = {
      title: formState.title,
      category: formState.category,
      stockTotal: Number(formState.stockTotal) || 0,
      pricing: {
        dailyRate: Number(formState.pricing.dailyRate) || 0,
        weeklyRate: Number(formState.pricing.weeklyRate) || 0,
        monthlyRate: Number(formState.pricing.monthlyRate) || 0,
      },
      description: formState.description,
      status: formState.status,
    };

    try {
      if (editingProductId) {
        await apiRequest(`/products/${editingProductId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setShowAddModal(false);
      setEditingProductId(null);
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      const [productsResponse, statsResponse] = await Promise.all([
        apiRequest(`/products/mine?${params.toString()}`),
        apiRequest('/products/stats'),
      ]);
      setProducts(productsResponse?.items || []);
      setStats(statsResponse?.stats || { totalProducts: 0, totalStock: 0, availableToday: 0, onHire: 0 });
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to save product.');
    }
  };

  const handleToggleStatus = async (product) => {
    try {
      await apiRequest(`/products/${product._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: product.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
        }),
      });
      setProducts((prev) =>
        prev.map((item) =>
          item._id === product._id ? { ...item, status: product.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' } : item
        )
      );
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to update status.');
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await apiRequest(`/products/${productId}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((item) => item._id !== productId));
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to remove product.');
    }
  };

  const updateField = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const updatePricing = (field, value) => {
    setFormState((prev) => ({
      ...prev,
      pricing: { ...prev.pricing, [field]: value },
    }));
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
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-black mb-2">Your Products</h1>
            <p className="text-gray-600" style={{ fontSize: '20px' }}>
              Manage your equipment inventory
            </p>
          </div>
          <button 
            onClick={openCreateModal}
            className="flex items-center gap-2 px-6 py-3 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add New Product
          </button>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-white border border-gray-200 rounded-lg p-6"
          >
            <p className="text-gray-600 mb-2">Total Products</p>
            <p className="text-black text-3xl">{isLoading ? '...' : stats.totalProducts}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white border border-gray-200 rounded-lg p-6"
          >
            <p className="text-gray-600 mb-2">Total Stock</p>
            <p className="text-black text-3xl">{isLoading ? '...' : stats.totalStock}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="bg-white border border-gray-200 rounded-lg p-6"
          >
            <p className="text-gray-600 mb-2">Available</p>
            <p className="text-green-600 text-3xl">{isLoading ? '...' : stats.availableToday}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-white border border-gray-200 rounded-lg p-6"
          >
            <p className="text-gray-600 mb-2">On Hire</p>
            <p className="text-orange-600 text-3xl">{isLoading ? '...' : stats.onHire}</p>
          </motion.div>
        </div>

        {/* Search and Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="bg-white border border-gray-200 rounded-lg p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
            >
              <option value="all">All Categories</option>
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

        {isLoading && (
          <div className="mb-6 text-sm text-gray-500">Loading products...</div>
        )}

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 + index * 0.05 }}
              className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:border-gray-400 hover:shadow-lg transition-all"
            >
              <div className="h-48 bg-gray-100 overflow-hidden relative">
                <Image
                  src={product.images?.[0] || '/images/related-excavator.jpg'}
                  alt={product.title}
                  fill
                  className="object-cover hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute top-3 right-3">
                  <span className={`px-3 py-1 rounded-full text-xs ${
                    product.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {product.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <div className="mb-4">
                  <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full mb-2">
                    {product.category}
                  </span>
                  <h3 className="text-black mb-2">{product.title}</h3>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-xs text-gray-500 mb-1">Stock</p>
                    <p className="text-black">{product.stockTotal}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500 mb-1">Available</p>
                    <p className="text-green-600">{product.stockTotal}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500 mb-1">On Hire</p>
                    <p className="text-orange-600">0</p>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 space-y-2 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Daily:</span>
                    <span className="text-black">{formatCurrency(product.pricing?.dailyRate)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Weekly:</span>
                    <span className="text-black">{formatCurrency(product.pricing?.weeklyRate)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Monthly:</span>
                    <span className="text-black">{formatCurrency(product.pricing?.monthlyRate)}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(product)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:border-black transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleToggleStatus(product)}
                    className="px-3 py-2 border border-gray-300 rounded-lg hover:border-black transition-colors"
                  >
                    {product.status === 'ACTIVE' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(product._id)}
                    className="px-3 py-2 border border-red-300 text-red-600 rounded-lg hover:border-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {!isLoading && filteredProducts.length === 0 && (
          <div className="mt-6 text-center text-gray-500">No products match your filters.</div>
        )}

        {/* Add Product Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <h2 className="text-black text-2xl mb-6">{editingProductId ? 'Edit Product' : 'Add New Product'}</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Product Name</label>
                    <input
                      type="text"
                      placeholder="e.g., Excavator 20T"
                      value={formState.title}
                      onChange={(e) => updateField('title', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 mb-2 text-sm">Category</label>
                    <select
                      value={formState.category}
                      onChange={(e) => updateField('category', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                    >
                      <option>Construction</option>
                      <option>Access</option>
                      <option>Traffic Management</option>
                      <option>Power & Lighting</option>
                      <option>Material Handling</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2 text-sm">Stock Quantity</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={formState.stockTotal}
                      onChange={(e) => updateField('stockTotal', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-gray-700 mb-2 text-sm">Daily Rate</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={formState.pricing.dailyRate}
                      onChange={(e) => updatePricing('dailyRate', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2 text-sm">Weekly Rate</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={formState.pricing.weeklyRate}
                      onChange={(e) => updatePricing('weeklyRate', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2 text-sm">Monthly Rate</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={formState.pricing.monthlyRate}
                      onChange={(e) => updatePricing('monthlyRate', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Description</label>
                  <textarea
                    rows={4}
                    placeholder="Product description..."
                    value={formState.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors resize-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 mb-2 text-sm">Product Image</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-black transition-colors cursor-pointer">
                    <Plus className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Click to upload image</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingProductId(null);
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:border-black transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProduct}
                  className="flex-1 px-6 py-3 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 transition-colors"
                >
                  {editingProductId ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
