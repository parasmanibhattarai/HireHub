const Supplier = require("../models/Supplier");

async function getMySupplier(req, res, next) {
  try {
    const supplier = await Supplier.findById(req.user.supplierId);
    if (!supplier) {
      return res.status(404).json({ success: false, message: "Supplier not found" });
    }
    res.json({ success: true, supplier });
  } catch (e) {
    next(e);
  }
}

async function updateBusinessInfo(req, res, next) {
  try {
    const supplier = await Supplier.findByIdAndUpdate(
      req.user.supplierId,
      {
        businessName: req.body.businessName,
        abn: req.body.abn,
        description: req.body.description,
        website: req.body.website,
      },
      { new: true }
    );
    res.json({ success: true, supplier });
  } catch (e) {
    next(e);
  }
}

async function updateContact(req, res, next) {
  try {
    const supplier = await Supplier.findByIdAndUpdate(
      req.user.supplierId,
      { contact: req.body },
      { new: true }
    );
    res.json({ success: true, supplier });
  } catch (e) {
    next(e);
  }
}

async function updateBilling(req, res, next) {
  try {
    const supplier = await Supplier.findByIdAndUpdate(
      req.user.supplierId,
      { billing: req.body },
      { new: true }
    );
    res.json({ success: true, supplier });
  } catch (e) {
    next(e);
  }
}

async function updateAddress(req, res, next) {
  try {
    const address = {
      label: req.body.label,
      street: req.body.street,
      suburb: req.body.suburb,
      state: req.body.state,
      postcode: req.body.postcode,
    };

    const supplier = await Supplier.findByIdAndUpdate(
      req.user.supplierId,
      { addresses: [address] },
      { new: true }
    );
    res.json({ success: true, supplier });
  } catch (e) {
    next(e);
  }
}

async function updateNotifications(req, res, next) {
  try {
    const supplier = await Supplier.findByIdAndUpdate(
      req.user.supplierId,
      { notificationPrefs: req.body },
      { new: true }
    );
    res.json({ success: true, supplier });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  getMySupplier,
  updateBusinessInfo,
  updateContact,
  updateBilling,
  updateAddress,
  updateNotifications,
};
