const express = require("express");
const {
  userSignup,
  userLogin,
  verifyUser,
  userLogout
} = require("../controllers/auth.controller");
const {limiter} = require('../configs/rateLimitter')
const { Authorization } = require("../middlewares/authorization.middleware");

const route = express.Router();

route.post("/signup", userSignup);
route.post("/login",userLogin);
route.get("/verify", Authorization, verifyUser);
route.post("/logout", Authorization, userLogout);

module.exports = route;
