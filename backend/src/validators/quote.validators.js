const { z } = require("zod");

const createQuoteRequestSchema = z.object({
  body: z.object({
    productId: z.string().min(10),
    note: z.string().optional(),
  }),
});

const respondQuoteSchema = z.object({
  params: z.object({ id: z.string().min(10) }),
  body: z.object({
    estimatedPricing: z.number().min(0),
    imageUrl: z.string().url().optional(),
    adminNotes: z.string().optional(),
  }),
});

const quoteIdSchema = z.object({
  params: z.object({ id: z.string().min(10) }),
});

module.exports = {
  createQuoteRequestSchema,
  respondQuoteSchema,
  quoteIdSchema,
};
