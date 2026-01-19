const { z } = require("zod");

const itemSchema = z.object({
  productId: z.string().min(10),
  qty: z.number().int().min(1),
});

const createBookingSchema = z.object({
  body: z.object({
    items: z.array(itemSchema).min(1),
    site: z.object({
      address: z.string().min(3),
      suburb: z.string().optional(),
      state: z.string().optional(),
      postcode: z.string().optional(),
    }),
    startDate: z.string().min(8), // ISO string
    endDate: z.string().min(8),   // ISO string
    notes: z.string().optional(),
  }),
});

const updateFulfillmentSchema = z.object({
  params: z.object({ id: z.string().min(10) }),
  body: z.object({
    status: z.enum([
      "QUOTE_REQUESTED",
      "AWAITING_CONFIRMATION",
      "JOB_CONFIRMED",
      "ON_ROUTE",
      "ON_HIRE",
      "OFF_HIRED",
      "PICKUP_SCHEDULED",
      "JOB_COMPLETED",
      "CANCELLED",
    ]),
    note: z.string().optional(),
  }),
});

const offHireSchema = z.object({
  params: z.object({ id: z.string().min(10) }),
  body: z.object({ note: z.string().optional() }).optional(),
});

module.exports = { createBookingSchema, updateFulfillmentSchema, offHireSchema };
