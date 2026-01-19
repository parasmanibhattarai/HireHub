"use client";

import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { ArrowLeft, Building2, CreditCard, Bell, Shield, Save, Camera, Phone } from 'lucide-react';
import Link from 'next/link';
import { apiRequest } from '../../../../lib/api';
import { useAuthGuard } from '../../../../lib/useAuth';

export default function SupplierProfile() {
  useAuthGuard({ requiredRoles: ['SUPPLIER_ADMIN'] });
  const [activeSection, setActiveSection] = useState('business');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [profileData, setProfileData] = useState({
    businessName: 'Sydney Equipment Hire Pty Ltd',
    abn: '12 345 678 901',
    email: 'info@sydneyequipment.com.au',
    phone: '+61 2 9876 5432',
    address: '456 Industrial Drive',
    suburb: 'Silverwater',
    state: 'NSW',
    postcode: '2128',
    addressLabel: 'Head Office',
    website: 'www.sydneyequipment.com.au',
    description: 'Leading equipment hire provider in Sydney with over 20 years of experience',
    contactPerson: 'Michael Johnson',
    contactEmail: 'michael@sydneyequipment.com.au',
    contactPhone: '+61 400 987 654',
    billingMethod: 'BANK',
    bankAccountName: '',
    bankBsb: '',
    bankAccountNumber: '',
    bankMasked: '',
    stripeAccountId: '',
    notificationEmail: true,
    notificationSms: false,
    notificationPush: true
  });

  useEffect(() => {
    const loadSupplier = async () => {
      try {
        const response = await apiRequest('/suppliers/me');
        const supplier = response?.supplier;
        if (!supplier) return;
        const address = supplier.addresses?.[0] || {};
        setProfileData((prev) => ({
          ...prev,
          businessName: supplier.businessName || '',
          abn: supplier.abn || '',
          description: supplier.description || '',
          website: supplier.website || '',
          address: address.street || '',
          suburb: address.suburb || '',
          state: address.state || 'NSW',
          postcode: address.postcode || '',
          addressLabel: address.label || '',
          contactPerson: supplier.contact?.name || '',
          contactEmail: supplier.contact?.email || '',
          contactPhone: supplier.contact?.phone || '',
          email: supplier.contact?.email || '',
          phone: supplier.contact?.phone || '',
          billingMethod: supplier.billing?.payoutMethod || 'BANK',
          bankAccountName: supplier.billing?.bankAccountName || '',
          bankBsb: supplier.billing?.bankBsb || '',
          bankAccountNumber: supplier.billing?.bankAccountNumber || '',
          bankMasked: supplier.billing?.bankMasked || '',
          stripeAccountId: supplier.billing?.stripeAccountId || '',
          notificationEmail: supplier.notificationPrefs?.email ?? true,
          notificationSms: supplier.notificationPrefs?.sms ?? false,
          notificationPush: supplier.notificationPrefs?.push ?? true,
        }));
      } catch (error) {
        // leave defaults if load fails
      }
    };

    loadSupplier();
  }, []);

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^[\d\s()+-]{6,}$/;
  const inputClass = (field) =>
    `w-full px-4 py-3 border rounded-lg focus:outline-none transition-colors ${
      fieldErrors[field] ? 'border-red-400 focus:border-red-500' : 'border-gray-300 focus:border-black'
    }`;

  const setFieldValue = (field, value) => {
    setProfileData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const updateSectionErrors = (fields, errors) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      fields.forEach((field) => {
        next[field] = '';
      });
      Object.entries(errors).forEach(([field, message]) => {
        next[field] = message;
      });
      return next;
    });
  };

  const validateBusiness = () => {
    const errors = {};
    if (!profileData.businessName.trim()) {
      errors.businessName = 'Business name is required.';
    }
    const abnDigits = profileData.abn.replace(/\s+/g, '');
    if (!abnDigits) {
      errors.abn = 'ABN is required.';
    } else if (abnDigits.length !== 11) {
      errors.abn = 'ABN must be 11 digits.';
    }
    if (!profileData.address.trim()) {
      errors.address = 'Street address is required.';
    }
    if (!profileData.suburb.trim()) {
      errors.suburb = 'Suburb is required.';
    }
    if (!profileData.postcode.trim()) {
      errors.postcode = 'Postcode is required.';
    } else if (!/^\d{4}$/.test(profileData.postcode.trim())) {
      errors.postcode = 'Postcode must be 4 digits.';
    }
    updateSectionErrors(
      ['businessName', 'abn', 'address', 'suburb', 'postcode'],
      errors
    );
    return Object.keys(errors).length === 0;
  };

  const validateContact = () => {
    const errors = {};
    if (!profileData.contactPerson.trim()) {
      errors.contactPerson = 'Contact name is required.';
    }
    if (!profileData.contactEmail.trim()) {
      errors.contactEmail = 'Contact email is required.';
    } else if (!emailPattern.test(profileData.contactEmail.trim())) {
      errors.contactEmail = 'Enter a valid email address.';
    }
    if (!profileData.contactPhone.trim()) {
      errors.contactPhone = 'Contact phone is required.';
    } else if (!phonePattern.test(profileData.contactPhone.trim())) {
      errors.contactPhone = 'Enter a valid phone number.';
    }
    updateSectionErrors(
      ['contactPerson', 'contactEmail', 'contactPhone'],
      errors
    );
    return Object.keys(errors).length === 0;
  };

  const validateBilling = () => {
    const errors = {};
    if (profileData.billingMethod === 'BANK') {
      if (!profileData.bankAccountName.trim()) {
        errors.bankAccountName = 'Account name is required.';
      }
      if (!profileData.bankBsb.trim()) {
        errors.bankBsb = 'BSB is required.';
      } else if (!/^\d{6}$/.test(profileData.bankBsb.trim())) {
        errors.bankBsb = 'BSB must be 6 digits.';
      }
      if (!profileData.bankAccountNumber.trim()) {
        errors.bankAccountNumber = 'Account number is required.';
      } else if (!/^\d{6,10}$/.test(profileData.bankAccountNumber.trim())) {
        errors.bankAccountNumber = 'Account number must be 6-10 digits.';
      }
    }
    if (profileData.billingMethod === 'STRIPE' && !profileData.stripeAccountId.trim()) {
      errors.stripeAccountId = 'Stripe account ID is required.';
    }
    updateSectionErrors(
      ['bankAccountName', 'bankBsb', 'bankAccountNumber', 'stripeAccountId'],
      errors
    );
    return Object.keys(errors).length === 0;
  };

  const handleSaveBusiness = async () => {
    setSaveMessage('');
    if (!validateBusiness()) {
      setSaveMessage('Please fix the highlighted fields.');
      return;
    }
    setIsSaving(true);
    try {
      await apiRequest('/suppliers/me/business', {
        method: 'PATCH',
        body: JSON.stringify({
          businessName: profileData.businessName,
          abn: profileData.abn,
          description: profileData.description,
          website: profileData.website,
        }),
      });
      await apiRequest('/suppliers/me/address', {
        method: 'PATCH',
        body: JSON.stringify({
          label: profileData.addressLabel,
          street: profileData.address,
          suburb: profileData.suburb,
          state: profileData.state,
          postcode: profileData.postcode,
        }),
      });
      setSaveMessage('Business details updated.');
    } catch (error) {
      setSaveMessage(error?.message || 'Unable to update business details.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveContact = async () => {
    setSaveMessage('');
    if (!validateContact()) {
      setSaveMessage('Please fix the highlighted fields.');
      return;
    }
    setIsSaving(true);
    try {
      await apiRequest('/suppliers/me/contact', {
        method: 'PATCH',
        body: JSON.stringify({
          name: profileData.contactPerson,
          email: profileData.contactEmail,
          phone: profileData.contactPhone,
        }),
      });
      setSaveMessage('Contact details updated.');
    } catch (error) {
      setSaveMessage(error?.message || 'Unable to update contact details.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveBilling = async () => {
    setSaveMessage('');
    if (!validateBilling()) {
      setSaveMessage('Please fix the highlighted fields.');
      return;
    }
    setIsSaving(true);
    try {
      await apiRequest('/suppliers/me/billing', {
        method: 'PATCH',
        body: JSON.stringify({
          payoutMethod: profileData.billingMethod,
          bankAccountName: profileData.bankAccountName,
          bankBsb: profileData.bankBsb,
          bankAccountNumber: profileData.bankAccountNumber,
          bankMasked: profileData.bankMasked,
          stripeAccountId: profileData.stripeAccountId,
        }),
      });
      setSaveMessage('Billing preferences updated.');
    } catch (error) {
      setSaveMessage(error?.message || 'Unable to update billing.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveNotifications = async () => {
    setIsSaving(true);
    setSaveMessage('');
    try {
      await apiRequest('/suppliers/me/notifications', {
        method: 'PATCH',
        body: JSON.stringify({
          email: profileData.notificationEmail,
          sms: profileData.notificationSms,
          push: profileData.notificationPush,
        }),
      });
      setSaveMessage('Notification preferences updated.');
    } catch (error) {
      setSaveMessage(error?.message || 'Unable to update notifications.');
    } finally {
      setIsSaving(false);
    }
  };

  const sections = [
    { id: 'business', name: 'Business Information', icon: Building2 },
    { id: 'contact', name: 'Contact Details', icon: Phone },
    { id: 'billing', name: 'Billing & Payment', icon: CreditCard },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'security', name: 'Security', icon: Shield }
  ];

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
          <h1 className="text-black mb-2">Business Profile</h1>
          <p className="text-gray-600" style={{ fontSize: '20px' }}>
            Manage your business information and settings
          </p>
        </motion.div>

        {saveMessage && (
          <div className="mb-6 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700">
            {saveMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-1"
          >
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              {/* Business Logo */}
              <div className="text-center mb-6 pb-6 border-b border-gray-200">
                <div className="relative inline-block mb-4">
                  <div className="w-24 h-24 bg-gray-200 rounded-lg flex items-center justify-center">
                    <Building2 className="w-12 h-12 text-gray-500" />
                  </div>
                  <button className="absolute bottom-0 right-0 p-2 bg-yellow-400 rounded-full hover:bg-yellow-500 transition-colors">
                    <Camera className="w-4 h-4 text-black" />
                  </button>
                </div>
                <h3 className="text-black mb-1">{profileData.businessName}</h3>
                <p className="text-gray-600 text-sm">ABN: {profileData.abn}</p>
              </div>

              {/* Navigation Menu */}
              <nav className="space-y-2">
                {sections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all ${
                        activeSection === section.id
                          ? 'bg-black text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{section.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-3"
          >
            <div className="bg-white border border-gray-200 rounded-lg p-8">
              {/* Business Information */}
              {activeSection === 'business' && (
                <div>
                  <h2 className="text-black mb-6 text-2xl">Business Information</h2>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-gray-700 mb-2 text-sm">Business Name</label>
                      <input
                        type="text"
                        value={profileData.businessName}
                        onChange={(e) => setFieldValue('businessName', e.target.value)}
                        className={inputClass('businessName')}
                      />
                      {fieldErrors.businessName && (
                        <p className="mt-2 text-sm text-red-500">{fieldErrors.businessName}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-2 text-sm">ABN</label>
                      <input
                        type="text"
                        value={profileData.abn}
                        onChange={(e) => setFieldValue('abn', e.target.value)}
                        className={inputClass('abn')}
                      />
                      {fieldErrors.abn && (
                        <p className="mt-2 text-sm text-red-500">{fieldErrors.abn}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-2 text-sm">Business Description</label>
                      <textarea
                        rows={4}
                        value={profileData.description}
                        onChange={(e) => setProfileData({...profileData, description: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-2 text-sm">Website</label>
                      <input
                        type="text"
                        value={profileData.website}
                        onChange={(e) => setProfileData({...profileData, website: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-2 text-sm">Address Label</label>
                      <input
                        type="text"
                        value={profileData.addressLabel}
                        onChange={(e) => setProfileData({...profileData, addressLabel: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-2 text-sm">Street Address</label>
                      <input
                        type="text"
                        value={profileData.address}
                        onChange={(e) => setFieldValue('address', e.target.value)}
                        className={inputClass('address')}
                      />
                      {fieldErrors.address && (
                        <p className="mt-2 text-sm text-red-500">{fieldErrors.address}</p>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-gray-700 mb-2 text-sm">Suburb</label>
                        <input
                          type="text"
                          value={profileData.suburb}
                          onChange={(e) => setFieldValue('suburb', e.target.value)}
                          className={inputClass('suburb')}
                        />
                        {fieldErrors.suburb && (
                          <p className="mt-2 text-sm text-red-500">{fieldErrors.suburb}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-gray-700 mb-2 text-sm">State</label>
                        <select
                          value={profileData.state}
                          onChange={(e) => setProfileData({...profileData, state: e.target.value})}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                        >
                          <option value="NSW">NSW</option>
                          <option value="VIC">VIC</option>
                          <option value="QLD">QLD</option>
                          <option value="SA">SA</option>
                          <option value="WA">WA</option>
                          <option value="TAS">TAS</option>
                          <option value="NT">NT</option>
                          <option value="ACT">ACT</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-gray-700 mb-2 text-sm">Postcode</label>
                        <input
                          type="text"
                          value={profileData.postcode}
                          onChange={(e) => setFieldValue('postcode', e.target.value)}
                          className={inputClass('postcode')}
                        />
                        {fieldErrors.postcode && (
                          <p className="mt-2 text-sm text-red-500">{fieldErrors.postcode}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleSaveBusiness}
                    disabled={isSaving}
                    className={`mt-6 flex items-center gap-2 px-6 py-3 rounded-lg transition-colors ${
                      isSaving ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-yellow-400 text-black hover:bg-yellow-500'
                    }`}
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                </div>
              )}

              {/* Contact Details */}
              {activeSection === 'contact' && (
                <div>
                  <h2 className="text-black mb-6 text-2xl">Contact Details</h2>
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-black mb-4">Primary Contact</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-gray-700 mb-2 text-sm">Contact Person Name</label>
                          <input
                            type="text"
                            value={profileData.contactPerson}
                            onChange={(e) => setFieldValue('contactPerson', e.target.value)}
                            className={inputClass('contactPerson')}
                          />
                          {fieldErrors.contactPerson && (
                            <p className="mt-2 text-sm text-red-500">{fieldErrors.contactPerson}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-gray-700 mb-2 text-sm">Contact Email</label>
                          <input
                            type="email"
                            value={profileData.contactEmail}
                            onChange={(e) => setFieldValue('contactEmail', e.target.value)}
                            className={inputClass('contactEmail')}
                          />
                          {fieldErrors.contactEmail && (
                            <p className="mt-2 text-sm text-red-500">{fieldErrors.contactEmail}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-gray-700 mb-2 text-sm">Contact Phone</label>
                          <input
                            type="tel"
                            value={profileData.contactPhone}
                            onChange={(e) => setFieldValue('contactPhone', e.target.value)}
                            className={inputClass('contactPhone')}
                          />
                          {fieldErrors.contactPhone && (
                            <p className="mt-2 text-sm text-red-500">{fieldErrors.contactPhone}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-200">
                      <h3 className="text-black mb-4">Business Contact</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-gray-700 mb-2 text-sm">Business Email</label>
                          <input
                            type="email"
                            value={profileData.contactEmail}
                            disabled
                            className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 mb-2 text-sm">Business Phone</label>
                          <input
                            type="tel"
                            value={profileData.contactPhone}
                            disabled
                            className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleSaveContact}
                    disabled={isSaving}
                    className={`mt-6 flex items-center gap-2 px-6 py-3 rounded-lg transition-colors ${
                      isSaving ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-yellow-400 text-black hover:bg-yellow-500'
                    }`}
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                </div>
              )}

              {/* Billing & Payment */}
              {activeSection === 'billing' && (
                <div>
                  <h2 className="text-black mb-6 text-2xl">Billing & Payment</h2>
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-black mb-4">Payout Method</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-gray-700 mb-2 text-sm">Method</label>
                          <select
                            value={profileData.billingMethod}
                            onChange={(e) => {
                              const value = e.target.value;
                              setProfileData({ ...profileData, billingMethod: value });
                              setFieldErrors((prev) => ({
                                ...prev,
                                bankAccountName: '',
                                bankBsb: '',
                                bankAccountNumber: '',
                                stripeAccountId: '',
                              }));
                            }}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                          >
                            <option value="BANK">Bank Transfer</option>
                            <option value="STRIPE">Stripe</option>
                          </select>
                        </div>
                        {profileData.billingMethod === 'BANK' && (
                          <div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                              <div>
                                <label className="block text-gray-700 mb-2 text-sm">Account Name</label>
                                <input
                                  type="text"
                                  value={profileData.bankAccountName}
                                  onChange={(e) => setFieldValue('bankAccountName', e.target.value)}
                                  className={inputClass('bankAccountName')}
                                />
                                {fieldErrors.bankAccountName && (
                                  <p className="mt-2 text-sm text-red-500">{fieldErrors.bankAccountName}</p>
                                )}
                              </div>
                              <div>
                                <label className="block text-gray-700 mb-2 text-sm">BSB</label>
                                <input
                                  type="text"
                                  value={profileData.bankBsb}
                                  onChange={(e) => setFieldValue('bankBsb', e.target.value)}
                                  className={inputClass('bankBsb')}
                                />
                                {fieldErrors.bankBsb && (
                                  <p className="mt-2 text-sm text-red-500">{fieldErrors.bankBsb}</p>
                                )}
                              </div>
                            </div>
                            <div className="mb-4">
                              <label className="block text-gray-700 mb-2 text-sm">Account Number</label>
                              <input
                                type="text"
                                value={profileData.bankAccountNumber}
                                onChange={(e) => setFieldValue('bankAccountNumber', e.target.value)}
                                className={inputClass('bankAccountNumber')}
                              />
                              {fieldErrors.bankAccountNumber && (
                                <p className="mt-2 text-sm text-red-500">{fieldErrors.bankAccountNumber}</p>
                              )}
                            </div>
                            <label className="block text-gray-700 mb-2 text-sm">Masked Bank Details</label>
                            <input
                              type="text"
                              placeholder="**** 1234"
                              value={profileData.bankMasked}
                              onChange={(e) => setProfileData({ ...profileData, bankMasked: e.target.value })}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                            />
                            <p className="text-xs text-gray-500 mt-2">Store masked details only. Contact support to update full bank info.</p>
                          </div>
                        )}
                        {profileData.billingMethod === 'STRIPE' && (
                          <div>
                            <label className="block text-gray-700 mb-2 text-sm">Stripe Account ID</label>
                            <input
                              type="text"
                              value={profileData.stripeAccountId}
                              onChange={(e) => setFieldValue('stripeAccountId', e.target.value)}
                              className={inputClass('stripeAccountId')}
                            />
                            {fieldErrors.stripeAccountId && (
                              <p className="mt-2 text-sm text-red-500">{fieldErrors.stripeAccountId}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleSaveBilling}
                    disabled={isSaving}
                    className={`mt-6 flex items-center gap-2 px-6 py-3 rounded-lg transition-colors ${
                      isSaving ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-yellow-400 text-black hover:bg-yellow-500'
                    }`}
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                </div>
              )}

              {/* Notifications */}
              {activeSection === 'notifications' && (
                <div>
                  <h2 className="text-black mb-6 text-2xl">Notification Preferences</h2>
                  <div className="space-y-4">
                    {[
                      {
                        id: 'email',
                        label: 'Email Notifications',
                        description: 'Receive updates about new bookings and changes',
                        checked: profileData.notificationEmail,
                        onChange: (value) => setProfileData({ ...profileData, notificationEmail: value }),
                      },
                      {
                        id: 'sms',
                        label: 'SMS Alerts',
                        description: 'Get time-sensitive updates via text message',
                        checked: profileData.notificationSms,
                        onChange: (value) => setProfileData({ ...profileData, notificationSms: value }),
                      },
                      {
                        id: 'push',
                        label: 'Push Notifications',
                        description: 'Enable in-app notifications for job activity',
                        checked: profileData.notificationPush,
                        onChange: (value) => setProfileData({ ...profileData, notificationPush: value }),
                      },
                    ].map((notification) => (
                      <div key={notification.id} className="p-4 border border-gray-200 rounded-lg flex items-center justify-between">
                        <div>
                          <p className="text-black mb-1">{notification.label}</p>
                          <p className="text-gray-600 text-sm">{notification.description}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notification.checked}
                            onChange={(e) => notification.onChange(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-400"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleSaveNotifications}
                    disabled={isSaving}
                    className={`mt-6 flex items-center gap-2 px-6 py-3 rounded-lg transition-colors ${
                      isSaving ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-yellow-400 text-black hover:bg-yellow-500'
                    }`}
                  >
                    <Save className="w-4 h-4" />
                    Save Preferences
                  </button>
                </div>
              )}

              {/* Security */}
              {activeSection === 'security' && (
                <div>
                  <h2 className="text-black mb-6 text-2xl">Security Settings</h2>
                  <p className="text-sm text-gray-500 mb-4">Security updates are managed by support for now.</p>
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-black mb-4">Change Password</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-gray-700 mb-2 text-sm">Current Password</label>
                          <input
                            type="password"
                            placeholder="Enter current password"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 mb-2 text-sm">New Password</label>
                          <input
                            type="password"
                            placeholder="Enter new password"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 mb-2 text-sm">Confirm New Password</label>
                          <input
                            type="password"
                            placeholder="Confirm new password"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                          />
                        </div>
                      </div>
                      <button
                        disabled
                        className="mt-4 px-6 py-3 bg-gray-200 text-gray-400 rounded-lg cursor-not-allowed"
                      >
                        Update Password
                      </button>
                    </div>
                    
                    <div className="pt-6 border-t border-gray-200">
                      <h3 className="text-black mb-4">Two-Factor Authentication</h3>
                      <p className="text-gray-600 text-sm mb-4">Add an extra layer of security to your business account</p>
                      <button
                        disabled
                        className="px-6 py-3 bg-gray-200 text-gray-400 rounded-lg cursor-not-allowed"
                      >
                        Enable 2FA
                      </button>
                    </div>

                    <div className="pt-6 border-t border-gray-200">
                      <h3 className="text-black mb-4">Active Sessions</h3>
                      <div className="space-y-3">
                        <div className="p-4 border border-gray-200 rounded-lg flex items-center justify-between">
                          <div>
                            <p className="text-black">Chrome on Windows</p>
                            <p className="text-gray-600 text-sm">Sydney, Australia • Active now</p>
                          </div>
                          <span className="text-green-600 text-sm">Current</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
