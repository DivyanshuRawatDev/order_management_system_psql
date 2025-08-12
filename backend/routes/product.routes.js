const express = require("express");
const {
  addProduct,
  getAllProducts,
  checkProductStocks,
  updateProductStock,
} = require("../controllers/product.controller");
const { isAdmin } = require("../middlewares/role.middleware");
const { Authorization } = require("../middlewares/authorization.middleware");

const route = express.Router();

route.get("/",getAllProducts);
route.post("/add",Authorization, isAdmin, addProduct);
route.patch(
  "/update-stock/:product_id",
  Authorization,
  isAdmin,
  updateProductStock
);

module.exports = route;
