"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, FileText, LayoutDashboard } from "lucide-react";
import { apiRequest } from "../../lib/api";

export function AdminNav() {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const response = await apiRequest("/notifications");
        const items = response?.notifications || [];
        const unread = items.filter((item) => !item.read).length;
        setUnreadCount(unread);
      } catch (error) {
        setUnreadCount(0);
      }
    };

    loadNotifications();
  }, []);

  return (
    <div className="mb-8 flex flex-wrap items-center gap-3">
      <Link
        href="/dashboard/admin"
        className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:border-black transition-colors text-sm"
      >
        <LayoutDashboard className="w-4 h-4" />
        Dashboard
      </Link>
      <Link
        href="/dashboard/admin/notifications"
        className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:border-black transition-colors text-sm"
      >
        <Bell className="w-4 h-4" />
        Notifications
        {unreadCount > 0 && (
          <span className="ml-1 inline-flex items-center justify-center rounded-full bg-black text-white text-xs w-5 h-5">
            {unreadCount}
          </span>
        )}
      </Link>
      <Link
        href="/dashboard/admin/quotes"
        className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:border-black transition-colors text-sm"
      >
        <FileText className="w-4 h-4" />
        Quotes
      </Link>
    </div>
  );
}
