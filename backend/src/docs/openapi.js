const openapi = {
  openapi: "3.0.3",
  info: {
    title: "HireHub Rentals API",
    version: "1.0.0",
    description:
      "API for HireHub Rentals (equipment hire broker). Includes auth, supplier portal, products, bookings/jobs, inventory-ledger availability, payments, invoices, and signed invoice downloads.",
  },
  servers: [
    { url: "http://localhost:5000", description: "Local" },
  ],
  tags: [
    { name: "Auth" },
    { name: "Suppliers" },
    { name: "Products" },
    { name: "Catalog" },
    { name: "Bookings" },
    { name: "Payments" },
    { name: "Invoices" },
    { name: "Invoice Downloads" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      ApiResponse: {
        type: "object",
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
        },
      },

      User: {
        type: "object",
        properties: {
          id: { type: "string" },
          role: { type: "string", enum: ["CUSTOMER", "SUPPLIER_ADMIN", "SUPPLIER_STAFF", "ADMIN"] },
          firstName: { type: "string", nullable: true },
          lastName: { type: "string", nullable: true },
          email: { type: "string" },
          phone: { type: "string", nullable: true },
          supplierId: { type: "string", nullable: true },
          status: { type: "string", enum: ["ACTIVE", "SUSPENDED"] },
          createdAt: { type: "string", format: "date-time" },
        },
      },

      Supplier: {
        type: "object",
        properties: {
          _id: { type: "string" },
          businessName: { type: "string" },
          abn: { type: "string" },
          description: { type: "string", nullable: true },
          website: { type: "string", nullable: true },
          logoUrl: { type: "string", nullable: true },
          addresses: {
            type: "array",
            items: {
              type: "object",
              properties: {
                label: { type: "string", nullable: true },
                street: { type: "string", nullable: true },
                suburb: { type: "string", nullable: true },
                state: { type: "string", nullable: true },
                postcode: { type: "string", nullable: true },
                geo: {
                  type: "object",
                  properties: { lat: { type: "number" }, lng: { type: "number" } },
                },
              },
            },
          },
          contact: {
            type: "object",
            properties: {
              name: { type: "string", nullable: true },
              email: { type: "string", nullable: true },
              phone: { type: "string", nullable: true },
            },
          },
          billing: {
            type: "object",
            properties: {
              payoutMethod: { type: "string", enum: ["BANK", "STRIPE"] },
              bankMasked: { type: "string", nullable: true },
              stripeAccountId: { type: "string", nullable: true },
            },
          },
          notificationPrefs: {
            type: "object",
            properties: {
              email: { type: "boolean" },
              sms: { type: "boolean" },
              push: { type: "boolean" },
            },
          },
          verificationStatus: { type: "string", enum: ["PENDING", "VERIFIED", "REJECTED"] },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },

      Product: {
        type: "object",
        properties: {
          _id: { type: "string" },
          supplierId: { type: "string" },
          category: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          images: { type: "array", items: { type: "string" } },
          specs: { type: "object", additionalProperties: true },
          pricing: {
            type: "object",
            properties: {
              dailyRate: { type: "number" },
              weeklyRate: { type: "number", nullable: true },
              monthlyRate: { type: "number", nullable: true },
              bond: { type: "number" },
              minHireDays: { type: "number" },
              deliveryFee: { type: "number" },
              gstIncluded: { type: "boolean" },
            },
          },
          stockTotal: { type: "integer" },
          status: { type: "string", enum: ["ACTIVE", "INACTIVE"] },
          availableMinQty: { type: "integer", nullable: true, description: "For catalog availability search responses." },
          createdAt: { type: "string", format: "date-time" },
        },
      },

      Booking: {
        type: "object",
        properties: {
          _id: { type: "string" },
          bookingNo: { type: "string" },
          customerId: { type: "string" },
          supplierId: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                productId: { type: "string" },
                titleSnapshot: { type: "string" },
                qty: { type: "integer" },
                pricingSnapshot: { type: "object", additionalProperties: true },
              },
            },
          },
          site: {
            type: "object",
            properties: {
              address: { type: "string" },
              suburb: { type: "string", nullable: true },
              state: { type: "string", nullable: true },
              postcode: { type: "string", nullable: true },
            },
          },
          startDate: { type: "string", format: "date-time" },
          endDate: { type: "string", format: "date-time" },
          bookingStatus: { type: "string", enum: ["NEW", "BOOKING", "ACTIVE", "COMPLETED"] },
          fulfillmentStatus: {
            type: "string",
            enum: ["PENDING", "CONFIRMED", "ON_ROUTE", "DELIVERED", "ON_HIRE", "OFF_HIRED", "CLOSED", "CANCELLED"],
          },
          paymentStatus: { type: "string", enum: ["UNPAID", "PARTIAL", "PAID", "REFUNDED"] },
          estimatedTotal: { type: "number" },
          finalTotal: { type: "number", nullable: true },
          invoiceId: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },

      Invoice: {
        type: "object",
        properties: {
          _id: { type: "string" },
          invoiceNo: { type: "string" },
          bookingId: { type: "string" },
          status: { type: "string", enum: ["DRAFT", "ISSUED", "PAID", "VOID"] },
          issuedAt: { type: "string", format: "date-time" },
          dueAt: { type: "string", format: "date-time", nullable: true },
          lineItems: {
            type: "array",
            items: {
              type: "object",
              properties: {
                label: { type: "string" },
                qty: { type: "integer" },
                unitPrice: { type: "number" },
                total: { type: "number" },
              },
            },
          },
          totals: {
            type: "object",
            properties: {
              subtotal: { type: "number" },
              gst: { type: "number" },
              total: { type: "number" },
            },
          },
          pdfKey: { type: "string", nullable: true, description: "Private S3 object key" },
          pdfBucket: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },

      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string" },
        },
      },
    },
  },

  paths: {
    "/api/health": {
      get: {
        tags: ["Auth"],
        summary: "Health check",
        responses: {
          200: {
            description: "OK",
            content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, status: { type: "string" } } } } },
          },
        },
      },
    },

    // AUTH
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register user (Customer or Supplier Admin)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  role: { type: "string", enum: ["CUSTOMER", "SUPPLIER_ADMIN"], default: "CUSTOMER" },
                  firstName: { type: "string" },
                  lastName: { type: "string" },
                  email: { type: "string" },
                  phone: { type: "string" },
                  password: { type: "string", minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "Registered",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    user: { $ref: "#/components/schemas/User" },
                    accessToken: { type: "string" },
                    refreshToken: { type: "string" },
                  },
                },
              },
            },
          },
          409: { description: "Email already registered", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },

    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login (single endpoint). Returns user.role + user.supplierId.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string" },
                  password: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Logged in",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    user: { $ref: "#/components/schemas/User" },
                    accessToken: { type: "string" },
                    refreshToken: { type: "string" },
                  },
                },
              },
            },
          },
          401: { description: "Invalid credentials", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },

    "/api/auth/refresh": {
      post: {
        tags: ["Auth"],
        summary: "Refresh tokens",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", required: ["refreshToken"], properties: { refreshToken: { type: "string" } } },
            },
          },
        },
        responses: {
          200: {
            description: "New tokens",
            content: {
              "application/json": {
                schema: { type: "object", properties: { success: { type: "boolean" }, accessToken: { type: "string" }, refreshToken: { type: "string" } } },
              },
            },
          },
          401: { description: "Refresh token invalid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },

    "/api/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Get current user",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "User", content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, user: { $ref: "#/components/schemas/User" } } } } } },
          401: { description: "Unauthorized" },
        },
      },
    },

    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Logout (revoke refresh token)",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Logged out", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } },
          401: { description: "Unauthorized" },
        },
      },
    },

    // SUPPLIERS
    "/api/suppliers/me": {
      get: {
        tags: ["Suppliers"],
        summary: "Get current supplier profile",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Supplier", content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, supplier: { $ref: "#/components/schemas/Supplier" } } } } } },
          403: { description: "Forbidden" },
        },
      },
    },

    "/api/suppliers/me/business": {
      patch: {
        tags: ["Suppliers"],
        summary: "Update supplier business info",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { businessName: { type: "string" }, abn: { type: "string" }, description: { type: "string" }, website: { type: "string" } },
              },
            },
          },
        },
        responses: {
          200: { description: "Updated", content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, supplier: { $ref: "#/components/schemas/Supplier" } } } } } },
        },
      },
    },

    "/api/suppliers/me/contact": {
      patch: {
        tags: ["Suppliers"],
        summary: "Update supplier contact details",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { name: { type: "string" }, email: { type: "string" }, phone: { type: "string" } },
              },
            },
          },
        },
        responses: { 200: { description: "Updated" } },
      },
    },

    "/api/suppliers/me/billing": {
      patch: {
        tags: ["Suppliers"],
        summary: "Update supplier billing",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  payoutMethod: { type: "string", enum: ["BANK", "STRIPE"] },
                  bankMasked: { type: "string" },
                  stripeAccountId: { type: "string" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Updated" } },
      },
    },

    "/api/suppliers/me/notifications": {
      patch: {
        tags: ["Suppliers"],
        summary: "Update supplier notification preferences",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { email: { type: "boolean" }, sms: { type: "boolean" }, push: { type: "boolean" } },
              },
            },
          },
        },
        responses: { 200: { description: "Updated" } },
      },
    },

    // PRODUCTS
    "/api/products/catalog": {
      get: {
        tags: ["Products"],
        summary: "Public catalog (basic listing)",
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "category", in: "query", schema: { type: "string" } },
          { name: "supplierId", in: "query", schema: { type: "string" } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
        ],
        responses: {
          200: {
            description: "Catalog results",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    items: { type: "array", items: { $ref: "#/components/schemas/Product" } },
                    total: { type: "integer" },
                    page: { type: "integer" },
                    limit: { type: "integer" },
                  },
                },
              },
            },
          },
        },
      },
    },

    "/api/products/stats": {
      get: {
        tags: ["Products"],
        summary: "Supplier dashboard product stats",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Stats" } },
      },
    },

    "/api/products/mine": {
      get: {
        tags: ["Products"],
        summary: "Supplier: list own products",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "category", in: "query", schema: { type: "string" } },
          { name: "status", in: "query", schema: { type: "string", enum: ["ACTIVE", "INACTIVE"] } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
        ],
        responses: { 200: { description: "Products list" } },
      },
    },

    "/api/products": {
      post: {
        tags: ["Products"],
        summary: "Supplier: create product",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/Product" } } },
        },
        responses: { 201: { description: "Created" } },
      },
    },

    "/api/products/{id}": {
      get: {
        tags: ["Products"],
        summary: "Supplier: get product by id",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Product" }, 404: { description: "Not found" } },
      },
      patch: {
        tags: ["Products"],
        summary: "Supplier: update product",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object" } } } },
        responses: { 200: { description: "Updated" } },
      },
      delete: {
        tags: ["Products"],
        summary: "Supplier: deactivate product (soft delete)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Deactivated" } },
      },
    },

    // ADVANCED CATALOG AVAILABILITY SEARCH
    "/api/catalog/search": {
      get: {
        tags: ["Catalog"],
        summary: "Advanced availability search (date range + qty + location)",
        parameters: [
          { name: "availableFrom", in: "query", required: true, schema: { type: "string", example: "2026-01-10" } },
          { name: "availableTo", in: "query", required: true, schema: { type: "string", example: "2026-01-12" } },
          { name: "qty", in: "query", schema: { type: "integer", default: 1 } },
          { name: "suburb", in: "query", schema: { type: "string" } },
          { name: "postcode", in: "query", schema: { type: "string" } },
          { name: "category", in: "query", schema: { type: "string" } },
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "supplierId", in: "query", schema: { type: "string" } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
        ],
        responses: {
          200: {
            description: "Available products",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    items: { type: "array", items: { $ref: "#/components/schemas/Product" } },
                    total: { type: "integer" },
                    page: { type: "integer" },
                    limit: { type: "integer" },
                  },
                },
              },
            },
          },
          400: { description: "Missing date range" },
        },
      },
    },

    // BOOKINGS
    "/api/bookings": {
      post: {
        tags: ["Bookings"],
        summary: "Customer: create booking request (reserves inventory)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["supplierId", "items", "site", "startDate", "endDate"],
                properties: {
                  supplierId: { type: "string" },
                  items: { type: "array", items: { type: "object", properties: { productId: { type: "string" }, qty: { type: "integer" } } } },
                  site: { type: "object", properties: { address: { type: "string" }, suburb: { type: "string" }, state: { type: "string" }, postcode: { type: "string" } } },
                  startDate: { type: "string", example: "2026-01-10" },
                  endDate: { type: "string", example: "2026-01-12" },
                  notes: { type: "string" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Created booking" }, 409: { description: "Insufficient availability" } },
      },
    },

    "/api/bookings/mine": {
      get: {
        tags: ["Bookings"],
        summary: "Customer: list bookings by tab",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "tab", in: "query", schema: { type: "string", enum: ["new", "booking", "active", "completed"], default: "new" } },
        ],
        responses: { 200: { description: "Bookings" } },
      },
    },

    "/api/bookings/{id}/cancel": {
      post: {
        tags: ["Bookings"],
        summary: "Customer: cancel booking (only PENDING/CONFIRMED)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Cancelled" }, 400: { description: "Cannot cancel" } },
      },
    },

    "/api/bookings/supplier": {
      get: {
        tags: ["Bookings"],
        summary: "Supplier: list bookings by fulfillment status",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "status", in: "query", schema: { type: "string" } }],
        responses: { 200: { description: "Supplier bookings" } },
      },
    },

    "/api/bookings/supplier/{id}/status": {
      patch: {
        tags: ["Bookings"],
        summary: "Supplier: update fulfillment status (state machine enforced)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", required: ["status"], properties: { status: { type: "string" }, note: { type: "string" } } } } },
        },
        responses: { 200: { description: "Updated" }, 400: { description: "Invalid transition" } },
      },
    },

    // PAYMENTS
    "/api/payments/create-intent": {
      post: {
        tags: ["Payments"],
        summary: "Customer: create Stripe PaymentIntent",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", required: ["bookingId"], properties: { bookingId: { type: "string" } } } } },
        },
        responses: { 200: { description: "clientSecret returned" } },
      },
    },

    "/api/payments/webhook": {
      post: {
        tags: ["Payments"],
        summary: "Stripe webhook (raw body). Do not call manually from Swagger UI.",
        description: "Requires raw body and Stripe signature header. This endpoint is for Stripe only.",
        responses: { 200: { description: "OK" }, 400: { description: "Webhook error" } },
      },
    },

    // INVOICES
    "/api/invoices/booking/{bookingId}": {
      get: {
        tags: ["Invoices"],
        summary: "Customer: get invoice for booking",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "bookingId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Invoice", content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, invoice: { $ref: "#/components/schemas/Invoice" } } } } } } },
      },
    },

    "/api/invoices/supplier/booking/{bookingId}": {
      get: {
        tags: ["Invoices"],
        summary: "Supplier: get invoice for booking",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "bookingId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Invoice" } },
      },
    },

    "/api/invoice-download/{id}/signed-url": {
      get: {
        tags: ["Invoice Downloads"],
        summary: "Get signed URL for invoice PDF (private S3)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: {
            description: "Signed URL",
            content: { "application/json": { schema: { type: "object", properties: { success: { type: "boolean" }, url: { type: "string" }, expiresInSeconds: { type: "integer" } } } } },
          },
          403: { description: "Access denied" },
          404: { description: "Invoice not found / PDF not generated" },
        },
      },
    },
  },
};

module.exports = openapi;
