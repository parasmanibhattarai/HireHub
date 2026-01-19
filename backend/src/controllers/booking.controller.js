const bookingService = require("../services/booking.service");

async function create(req, res, next) {
  try {
    const booking = await bookingService.createBooking({
      customerId: req.user.sub,
      items: req.body.items,
      site: req.body.site,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      note: req.body.notes,
    });
    res.status(201).json({ success: true, booking });
  } catch (e) {
    next(e);
  }
}

async function myCustomerBookings(req, res, next) {
  try {
    const tab = req.query.tab || "new";
    const bookings = await bookingService.listCustomerBookings({ customerId: req.user.sub, tab });
    res.json({ success: true, bookings });
  } catch (e) {
    next(e);
  }
}

async function cancelByCustomer(req, res, next) {
  try {
    const booking = await bookingService.customerCancel({ customerId: req.user.sub, bookingId: req.params.id });
    res.json({ success: true, booking });
  } catch (e) {
    next(e);
  }
}

async function offHireByCustomer(req, res, next) {
  try {
    const booking = await bookingService.customerOffHire({
      customerId: req.user.sub,
      bookingId: req.params.id,
      note: req.body?.note,
    });
    res.json({ success: true, booking });
  } catch (e) {
    next(e);
  }
}

async function supplierList(req, res, next) {
  try {
    const bookings = await bookingService.listSupplierBookings({
      supplierId: req.user.role === "ADMIN" ? undefined : req.user.supplierId,
      status: req.query.status,
    });
    res.json({ success: true, bookings });
  } catch (e) {
    next(e);
  }
}

async function supplierUpdateStatus(req, res, next) {
  try {
    const booking = await bookingService.updateFulfillmentStatus({
      supplierUserId: req.user.sub,
      supplierId: req.user.role === "ADMIN" ? undefined : req.user.supplierId,
      bookingId: req.params.id,
      status: req.body.status,
      note: req.body.note,
    });
    res.json({ success: true, booking });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  create,
  myCustomerBookings,
  cancelByCustomer,
  offHireByCustomer,
  supplierList,
  supplierUpdateStatus,
};
        // Verify booking belongs to supplier
