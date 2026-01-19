const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

const { CORS_ORIGIN } = require("./config/env");
const { apiLimiter } = require("./middlewares/rateLimit");
const { errorHandler, notFound } = require("./middlewares/errorHandler");

const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");
const supplierRoutes = require("./routes/suppliers.routes");
const productRoutes = require("./routes/products.routes");
const bookingRoutes = require("./routes/bookings.routes");
const paymentRoutes = require("./routes/payments.routes");
const invoiceRoutes = require("./routes/invoices.routes");
const quoteRoutes = require("./routes/quotes.routes");
const notificationRoutes = require("./routes/notifications.routes");
const userRoutes = require("./routes/users.routes");
const docsRoutes = require("./routes/docs.routes");

const app = express();

// All middleware setup first
app.use(helmet());
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));
app.use("/api", apiLimiter);

// Then all routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/products", productRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);  // Move here
app.use("/api/invoices", invoiceRoutes);
app.use("/api/quotes", quoteRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/users", userRoutes);
app.use("/api/docs", docsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
