"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, ArrowLeft, CheckCircle } from "lucide-react";
import { apiRequest } from "../../../../lib/api";
import { formatDate } from "../../../../lib/formatters";
import { useAuthGuard } from "../../../../lib/useAuth";
import { AdminNav } from "../../../../components/admin/AdminNav";

export default function AdminNotificationsPage() {
  useAuthGuard({ requiredRoles: ["ADMIN"] });
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadNotifications = async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const response = await apiRequest("/notifications");
      setNotifications(response?.notifications || []);
    } catch (error) {
      setErrorMessage(error?.message || "Unable to load notifications.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markRead = async (id) => {
    try {
      await apiRequest(`/notifications/${id}/read`, { method: "PATCH" });
      setNotifications((prev) =>
        prev.map((item) => (item._id === id ? { ...item, read: true } : item))
      );
    } catch (error) {
      setErrorMessage(error?.message || "Unable to update notification.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24">
      <div className="max-w-[1200px] mx-auto px-8 py-12">
        <Link href="/dashboard/admin">
          <motion.button
            className="flex items-center gap-2 mb-8 text-gray-600 hover:text-black transition-colors"
            whileHover={{ x: -5 }}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </motion.button>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8 flex items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-black mb-2">Admin Notifications</h1>
            <p className="text-gray-600" style={{ fontSize: "20px" }}>
              Quote requests and system alerts.
            </p>
          </div>
          <Link
            href="/dashboard/admin/quotes"
            className="px-4 py-2 border border-gray-200 rounded-lg hover:border-black transition-colors text-sm"
          >
            View Quotes
          </Link>
        </motion.div>

        <AdminNav />

        {errorMessage && (
          <div className="mb-6 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {isLoading && (
          <div className="mb-6 text-sm text-gray-500">Loading notifications...</div>
        )}

        <div className="space-y-4">
          {notifications.map((item, index) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + index * 0.05 }}
              className={`bg-white border rounded-xl p-6 flex items-start gap-4 ${
                item.read ? "border-gray-200" : "border-yellow-300"
              }`}
            >
              <div className={`p-2 rounded-lg ${item.read ? "bg-gray-100" : "bg-yellow-100"}`}>
                <Bell className={`w-5 h-5 ${item.read ? "text-gray-500" : "text-yellow-700"}`} />
              </div>
              <div className="flex-1">
                <p className="text-black mb-1">{item.message}</p>
                <p className="text-gray-500 text-sm">
                  {item.type} • {formatDate(item.createdAt)}
                </p>
                {item.quoteId && (
                  <p className="text-xs text-gray-400 mt-2">Quote: {item.quoteId}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {!item.read && (
                  <button
                    onClick={() => markRead(item._id)}
                    className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:border-black transition-colors text-sm"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Mark Read
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {!isLoading && notifications.length === 0 && (
          <div className="text-center text-gray-500 mt-8">No notifications yet.</div>
        )}
      </div>
    </div>
  );
}
