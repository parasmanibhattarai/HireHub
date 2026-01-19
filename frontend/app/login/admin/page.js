"use client";

import { motion } from 'motion/react';
import { Shield, Mail, Lock, ArrowLeft, User } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiRequest } from '../../../lib/api';
import { getPortalRouteForRole, storeAuthPayload } from '../../../lib/auth';

export default function AdminLoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const parseName = (fullName) => {
    const trimmed = fullName.trim();
    if (!trimmed) return {};
    const parts = trimmed.split(/\s+/);
    const firstName = parts.shift();
    const lastName = parts.join(' ');
    return { firstName, ...(lastName ? { lastName } : {}) };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!isLogin && formState.password !== formState.confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    setIsSubmitting(true);

    try {
      let response;
      if (isLogin) {
        response = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: formState.email,
            password: formState.password,
          }),
        });
      } else {
        const nameParts = parseName(formState.fullName);
        response = await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            role: 'ADMIN',
            email: formState.email,
            password: formState.password,
            ...nameParts,
          }),
        });
      }

      storeAuthPayload(response);
      const nextRoute = getPortalRouteForRole(response?.user?.role);
      router.push(nextRoute);
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <Link href="/login" className="inline-flex items-center gap-2 text-gray-600 hover:text-black transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to account selection
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white border border-gray-200 rounded-xl p-8 shadow-lg"
        >
          <div className="flex flex-col items-center text-center mb-6">
            <div className="bg-black w-14 h-14 rounded-full flex items-center justify-center mb-3">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-black mb-1" style={{ fontSize: '28px' }}>
              Admin {isLogin ? 'Login' : 'Register'}
            </h1>
            <p className="text-gray-600 text-sm">
              {isLogin ? 'Use your admin credentials to access the dashboard' : 'Create an admin account for testing'}
            </p>
          </div>

          <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 px-4 py-2.5 rounded-lg transition-all text-sm ${
                isLogin ? 'bg-white text-black shadow-sm' : 'text-gray-600 hover:text-black'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 px-4 py-2.5 rounded-lg transition-all text-sm ${
                !isLogin ? 'bg-white text-black shadow-sm' : 'text-gray-600 hover:text-black'
              }`}
            >
              Create Admin
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1.5">
                <label htmlFor="name" className="text-gray-700 text-sm block">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="name"
                    type="text"
                    name="fullName"
                    placeholder="Admin User"
                    value={formState.fullName}
                    onChange={handleChange}
                    className="w-full pl-9 h-11 border border-gray-300 rounded-lg focus:border-black focus:outline-none focus:ring-1 focus:ring-black transition-colors"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-gray-700 text-sm block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="admin@example.com"
                  value={formState.email}
                  onChange={handleChange}
                  className="w-full pl-9 h-11 border border-gray-300 rounded-lg focus:border-black focus:outline-none focus:ring-1 focus:ring-black transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-gray-700 text-sm block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formState.password}
                  onChange={handleChange}
                  className="w-full pl-9 h-11 border border-gray-300 rounded-lg focus:border-black focus:outline-none focus:ring-1 focus:ring-black transition-colors"
                />
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-1.5">
                <label htmlFor="confirm-password" className="text-gray-700 text-sm block">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="confirm-password"
                    type="password"
                    name="confirmPassword"
                    placeholder="••••••••"
                    value={formState.confirmPassword}
                    onChange={handleChange}
                    className="w-full pl-9 h-11 border border-gray-300 rounded-lg focus:border-black focus:outline-none focus:ring-1 focus:ring-black transition-colors"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-black text-white hover:bg-gray-800 transition-colors h-11 mt-6 rounded-lg font-medium"
            >
              {isSubmitting ? 'Connecting...' : isLogin ? 'Login to Admin' : 'Create Admin Account'}
            </button>
          </form>

          {errorMessage && (
            <p className="mt-4 text-sm text-red-600" role="alert">
              {errorMessage}
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
