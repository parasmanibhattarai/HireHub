"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { Bell, FileText } from "lucide-react";
import { useAuthGuard } from "../../../lib/useAuth";
import { AdminNav } from "../../../components/admin/AdminNav";

export default function AdminDashboard() {
  useAuthGuard({ requiredRoles: ["ADMIN"] });

  return (
    <div className="min-h-screen bg-gray-50 pt-24">
      <div className="max-w-[1200px] mx-auto px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <h1 className="text-black mb-2">Admin Dashboard</h1>
          <p className="text-gray-600" style={{ fontSize: "20px" }}>
            Review quote activity and notifications.
          </p>
        </motion.div>

        <AdminNav />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link href="/dashboard/admin/notifications">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-yellow-400 hover:shadow-2xl transition-all cursor-pointer group h-full"
              whileHover={{ y: -8 }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="p-3 bg-yellow-100 rounded-xl group-hover:bg-yellow-400 transition-colors">
                  <Bell className="w-7 h-7 text-yellow-600 group-hover:text-black transition-colors" />
                </div>
              </div>
              <h3 className="text-black mb-2 text-2xl">Notifications</h3>
              <p className="text-gray-600 text-sm">
                Track new quote requests and system alerts.
              </p>
            </motion.div>
          </Link>

          <Link href="/dashboard/admin/quotes">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-yellow-400 hover:shadow-2xl transition-all cursor-pointer group h-full"
              whileHover={{ y: -8 }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="p-3 bg-blue-100 rounded-xl group-hover:bg-blue-400 transition-colors">
                  <FileText className="w-7 h-7 text-blue-600 group-hover:text-black transition-colors" />
                </div>
              </div>
              <h3 className="text-black mb-2 text-2xl">Quote Management</h3>
              <p className="text-gray-600 text-sm">
                Respond to customer quote requests.
              </p>
            </motion.div>
          </Link>
        </div>
      </div>
    </div>
  );
}
