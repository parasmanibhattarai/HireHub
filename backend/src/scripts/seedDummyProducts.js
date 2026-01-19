const mongoose = require("mongoose");
const env = require("../config/env");
const Supplier = require("../models/Supplier");
const Product = require("../models/Product");

const DUMMY_SUPPLIER = {
  businessName: "Demo Supplier",
  abn: "00000000000",
  contact: {
    name: "Demo Supplier",
    email: "demo@hirehub.local",
    phone: "0000000000",
  },
};

const PRODUCTS = [
  {
    title: "Excavator 20T",
    category: "Construction",
    description: "Heavy-duty excavator for large construction projects.",
    images: ["/images/related-excavator.jpg"],
    pricing: { dailyRate: 450, weeklyRate: 2800, monthlyRate: 9500, gstIncluded: true },
    stockTotal: 4,
  },
  {
    title: "Mini Excavator 5T",
    category: "Construction",
    description: "Compact excavator for tight-access job sites.",
    images: ["/images/related-excavator.jpg"],
    pricing: { dailyRate: 320, weeklyRate: 1950, monthlyRate: 6800, gstIncluded: true },
    stockTotal: 6,
  },
  {
    title: "Scissor Lift 19ft",
    category: "Access",
    description: "Electric scissor lift for indoor works and fit-outs.",
    images: ["/images/related-scissorlift.jpg"],
    pricing: { dailyRate: 280, weeklyRate: 1680, monthlyRate: 5600, gstIncluded: true },
    stockTotal: 5,
  },
  {
    title: "Boom Lift 45ft",
    category: "Access",
    description: "Articulating boom lift for high-reach access tasks.",
    images: ["/images/related-scissorlift.jpg"],
    pricing: { dailyRate: 520, weeklyRate: 3120, monthlyRate: 10400, gstIncluded: true },
    stockTotal: 3,
  },
  {
    title: "VMS Board",
    category: "Traffic Management",
    description: "Variable message sign for roadwork messaging.",
    images: ["/images/traffic-vms-boards.jpg"],
    pricing: { dailyRate: 350, weeklyRate: 2100, monthlyRate: 7000, gstIncluded: true },
    stockTotal: 8,
  },
  {
    title: "Lighting Tower",
    category: "Power & Lighting",
    description: "Mobile lighting tower for night works.",
    images: ["/images/traffic-lighting-towers.jpg"],
    pricing: { dailyRate: 220, weeklyRate: 1320, monthlyRate: 4400, gstIncluded: true },
    stockTotal: 7,
  },
  {
    title: "Generator 20KVA",
    category: "Power & Lighting",
    description: "Diesel generator for reliable power onsite.",
    images: ["/images/related-generator.jpg"],
    pricing: { dailyRate: 180, weeklyRate: 1080, monthlyRate: 3600, gstIncluded: true },
    stockTotal: 5,
  },
  {
    title: "Forklift 3T",
    category: "Material Handling",
    description: "Versatile forklift for warehouse operations.",
    images: ["/images/related-forklift.jpg"],
    pricing: { dailyRate: 220, weeklyRate: 1320, monthlyRate: 4400, gstIncluded: true },
    stockTotal: 4,
  },
];

async function run() {
  await mongoose.connect(env.MONGO_URI);
  const supplier = await Supplier.findOneAndUpdate(
    { businessName: DUMMY_SUPPLIER.businessName },
    { $setOnInsert: DUMMY_SUPPLIER },
    { new: true, upsert: true }
  );

  let upserted = 0;
  for (const item of PRODUCTS) {
    const updated = await Product.findOneAndUpdate(
      { supplierId: supplier._id, title: item.title },
      { $set: { ...item, supplierId: supplier._id, status: "ACTIVE" } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    if (updated) upserted += 1;
  }

  console.log(`Seeded ${upserted} products for ${supplier.businessName}.`);
  await mongoose.disconnect();
}

run().catch((error) => {
  console.error("Failed to seed dummy products:", error);
  process.exit(1);
});
