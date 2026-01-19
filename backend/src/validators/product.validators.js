const { z } = require("zod");

const pricingSchema = z.object({
  dailyRate: z.number().min(0),
  weeklyRate: z.number().min(0).optional(),
  monthlyRate: z.number().min(0).optional(),
  bond: z.number().min(0).optional(),
  minHireDays: z.number().int().min(1).optional(),
  deliveryFee: z.number().min(0).optional(),
  gstIncluded: z.boolean().optional(),
});

const createProductSchema = z.object({
  body: z.object({
    category: z.string().min(1),
    title: z.string().min(1),
    description: z.string().optional(),
    images: z.array(z.string().url()).optional(),
    specs: z.record(z.any()).optional(),
    pricing: pricingSchema,
    stockTotal: z.number().int().min(0),
    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  }),
});

const updateProductSchema = z.object({
  body: z.object({
    category: z.string().min(1).optional(),
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    images: z.array(z.string().url()).optional(),
    specs: z.record(z.any()).optional(),
    pricing: pricingSchema.optional(),
    stockTotal: z.number().int().min(0).optional(),
    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  }),
  params: z.object({
    id: z.string().min(10),
  }),
});

module.exports = { createProductSchema, updateProductSchema };
