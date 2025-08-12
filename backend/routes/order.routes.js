const express = require("express");
const {
  userPlaceOrder,
  getAllOrders,
  updatePayment,
  cancelOrder,
  confirmOrder,
  updateOrderStatus,
  trackOrderId,
} = require("../controllers/order.controller");
const { Authorization } = require("../middlewares/authorization.middleware");
const { isAdmin } = require("../middlewares/role.middleware");

const route = express.Router();

route.post("/order-place", Authorization, userPlaceOrder);
route.get("/get-orders", Authorization, isAdmin, getAllOrders);
route.patch(
  "/update-payment-status/:order_id",
  Authorization,
  isAdmin,
  updatePayment
);

route.patch("/cancel-order/:order_id", Authorization, isAdmin, cancelOrder);

route.patch("/confirm-order/:order_id", Authorization, isAdmin, confirmOrder);

route.patch(
  "/update-status/:order_id",
  Authorization,
  isAdmin,
  updateOrderStatus
);

route.get("/track/:order_id", Authorization, trackOrderId);

module.exports = route;
