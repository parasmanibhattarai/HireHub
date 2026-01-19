"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, DollarSign, Send } from "lucide-react";
import { apiRequest } from "../../../../lib/api";
import { formatCurrency, formatDate } from "../../../../lib/formatters";
import { useAuthGuard } from "../../../../lib/useAuth";
import { AdminNav } from "../../../../components/admin/AdminNav";

export default function AdminQuotesPage() {
  useAuthGuard({ requiredRoles: ["ADMIN"] });
  const [quotes, setQuotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [drafts, setDrafts] = useState({});

  const loadQuotes = async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const response = await apiRequest("/quotes");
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

  const updateDraft = (id, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  const handleRespond = async (quoteId) => {
    const draft = drafts[quoteId] || {};
    try {
      await apiRequest(`/quotes/${quoteId}/respond`, {
        method: "POST",
        body: JSON.stringify({
          estimatedPricing: Number(draft.estimatedPricing) || 0,
          adminNotes: draft.adminNotes,
        }),
      });
      await loadQuotes();
    } catch (error) {
      setErrorMessage(error?.message || "Unable to respond to quote.");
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
            <span>Back to Notifications</span>
          </motion.button>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-black mb-2">Quote Management</h1>
          <p className="text-gray-600" style={{ fontSize: "20px" }}>
            Review and respond to customer quote requests.
          </p>
        </motion.div>

        <AdminNav />

        {errorMessage && (
          <div className="mb-6 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {isLoading && (
          <div className="mb-6 text-sm text-gray-500">Loading quotes...</div>
        )}

        <div className="space-y-4">
          {quotes.map((quote, index) => (
            <motion.div
              key={quote._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + index * 0.05 }}
              className="bg-white border border-gray-200 rounded-xl p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-black mb-2 text-xl">
                    {quote.productId?.title || "Quote"}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Customer:{" "}
                    {[quote.customerId?.firstName, quote.customerId?.lastName]
                      .filter(Boolean)
                      .join(" ") || quote.customerId?.email || "Customer"}
                  </p>
                  <p className="text-gray-500 text-xs mt-2">
                    Requested on {formatDate(quote.createdAt)}
                  </p>
                </div>
                <span className="text-sm text-gray-600">Status: {quote.status}</span>
              </div>

              <div className="mt-4 text-sm text-gray-600">
                Supplier: {quote.supplierId?.businessName || "Supplier"}
              </div>

              {quote.requestedNote && (
                <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">
                  {quote.requestedNote}
                </div>
              )}

              {quote.status === "REQUESTED" && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Estimate</label>
                    <div className="relative">
                      <DollarSign className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="number"
                        value={drafts[quote._id]?.estimatedPricing || ""}
                        onChange={(e) => updateDraft(quote._id, "estimatedPricing", e.target.value)}
                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm text-gray-600 mb-2">Admin Notes</label>
                    <input
                      type="text"
                      value={drafts[quote._id]?.adminNotes || ""}
                      onChange={(e) => updateDraft(quote._id, "adminNotes", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <button
                      onClick={() => handleRespond(quote._id)}
                      className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      Send Quote
                    </button>
                  </div>
                </div>
              )}

              {quote.status !== "REQUESTED" && (
                <div className="mt-4 text-sm text-gray-600">
                  Estimate: {formatCurrency(quote.estimatedPricing || 0)}
                  {quote.adminNotes ? ` • Notes: ${quote.adminNotes}` : ""}
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {!isLoading && quotes.length === 0 && (
          <div className="text-center text-gray-500 mt-8">No quotes yet.</div>
        )}
      </div>
    </div>
  );
}
