"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle, XCircle, Clock } from "lucide-react";
import { apiRequest } from "../../../../lib/api";
import { formatCurrency, formatDate } from "../../../../lib/formatters";
import { useAuthGuard } from "../../../../lib/useAuth";

const statusMeta = {
  REQUESTED: { label: "Requested", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  QUOTED: { label: "Quoted", color: "bg-blue-100 text-blue-700", icon: Clock },
  ACCEPTED: { label: "Accepted", color: "bg-green-100 text-green-700", icon: CheckCircle },
  DECLINED: { label: "Declined", color: "bg-gray-100 text-gray-700", icon: XCircle },
};

export default function CustomerQuotesPage() {
  useAuthGuard({ requiredRoles: ["CUSTOMER"] });
  const [quotes, setQuotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadQuotes = async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const response = await apiRequest("/quotes/mine");
      setQuotes(response?.quotes || []);
    } catch (error) {
      setErrorMessage(error?.message || "Unable to load quotes.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadQuotes();
  }, []);

  const handleAction = async (id, action) => {
    try {
      await apiRequest(`/quotes/${id}/${action}`, { method: "POST" });
      await loadQuotes();
    } catch (error) {
      setErrorMessage(error?.message || "Unable to update quote.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24">
      <div className="max-w-[1200px] mx-auto px-8 py-12">
        <Link href="/dashboard/customer">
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
          className="mb-8"
        >
          <h1 className="text-black mb-2">Quote Requests</h1>
          <p className="text-gray-600" style={{ fontSize: "20px" }}>
            Track supplier responses and take action.
          </p>
        </motion.div>

        {errorMessage && (
          <div className="mb-6 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {isLoading && (
          <div className="mb-6 text-sm text-gray-500">Loading quotes...</div>
        )}

        <div className="space-y-4">
          {quotes.map((quote, index) => {
            const meta = statusMeta[quote.status] || statusMeta.REQUESTED;
            const Icon = meta.icon;
            return (
              <motion.div
                key={quote._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 + index * 0.05 }}
                className="bg-white border border-gray-200 rounded-xl p-6"
              >
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <h3 className="text-black mb-2 text-xl">
                      {quote.productId?.title || "Quote Request"}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      Category: {quote.productId?.category || "N/A"}
                    </p>
                    <p className="text-gray-500 text-xs mt-2">
                      Requested on {formatDate(quote.createdAt)}
                    </p>
                  </div>
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-sm ${meta.color}`}>
                    <Icon className="w-4 h-4" />
                    {meta.label}
                  </span>
                </div>

                <div className="mt-4 flex flex-col gap-3">
                  <div className="flex items-center gap-6 text-sm text-gray-600">
                    <span>Supplier: {quote.supplierId?.businessName || "Assigned supplier"}</span>
                    {quote.estimatedPricing !== undefined && quote.estimatedPricing !== null && (
                      <span>Estimate: {formatCurrency(quote.estimatedPricing)}</span>
                    )}
                  </div>
                  {quote.adminNotes && (
                    <div className="rounded-lg bg-gray-50 border border-gray-200 px-4 py-3 text-sm text-gray-700">
                      {quote.adminNotes}
                    </div>
                  )}
                </div>

                {quote.status === "QUOTED" && (
                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={() => handleAction(quote._id, "accept")}
                      className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleAction(quote._id, "decline")}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:border-black transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      Decline
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {!isLoading && quotes.length === 0 && (
          <div className="text-center text-gray-500 mt-8">No quote requests yet.</div>
        )}
      </div>
    </div>
  );
}
