const productService = require("../services/product.service");

async function create(req, res, next) {
  try {
    const supplierId = req.user.supplierId;
    if (!supplierId) return res.status(403).json({ success: false, message: "Supplier access required" });

    const product = await productService.createProduct({ supplierId, data: req.body });
    res.status(201).json({ success: true, product });
  } catch (e) {
    next(e);
  }
}

async function listMine(req, res, next) {
  try {
    const supplierId = req.user.supplierId;
    const { search, category, status, page, limit } = req.query;

    const result = await productService.listSupplierProducts({
      supplierId,
      search,
      category,
      status,
      page,
      limit,
    });

    res.json({ success: true, ...result });
  } catch (e) {
    next(e);
  }
}

async function getMine(req, res, next) {
  try {
    const supplierId = req.user.supplierId;
    const product = await productService.getProductForSupplier({ supplierId, productId: req.params.id });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, product });
  } catch (e) {
    next(e);
  }
}

async function update(req, res, next) {
  try {
    const supplierId = req.user.supplierId;
    const product = await productService.updateProduct({
      supplierId,
      productId: req.params.id,
      data: req.body,
    });
    res.json({ success: true, product });
  } catch (e) {
    next(e);
  }
}

async function remove(req, res, next) {
  try {
    const supplierId = req.user.supplierId;
    const product = await productService.deleteProduct({ supplierId, productId: req.params.id });
    res.json({ success: true, product });
  } catch (e) {
    next(e);
  }
}

async function catalog(req, res, next) {
  try {
    const { search, category, supplierId, page, limit } = req.query;
    const result = await productService.publicCatalog({ search, category, supplierId, page, limit });
    res.json({ success: true, ...result });
  } catch (e) {
    next(e);
  }
}

async function stats(req, res, next) {
  try {
    const supplierId = req.user.supplierId;
    const result = await productService.supplierStats({ supplierId });
    res.json({ success: true, stats: result });
  } catch (e) {
    next(e);
  }
}

module.exports = { create, listMine, getMine, update, remove, catalog, stats };
