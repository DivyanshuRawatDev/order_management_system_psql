const { rateLimit } = require("express-rate-limit");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  handler: (req, res, next, options) => {
    return res.status(429).json({
      success: false,
      message:
        "Too many login attempts, please try again after 15 minutes",
    });
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { limiter };
