const express = require("express");
// const { connection } = require("./database/db");
const {pool} = require('./database/db')
const userAuth = require("./routes/auth.routes");
const productsRoute = require("./routes/product.routes");
const orderRoute = require("./routes/order.routes");
const cookieParser = require("cookie-parser");
const http = require("http");
const cors = require("cors");

const {
  globalErrorHandler,
} = require("./middlewares/globalErrorHandler.middleware");
const { initilizedSocket } = require("./configs/socket");
const { createUserTable } = require("./models/user.model");
const { createProductTable } = require("./models/product.model");
const { createOrderTable } = require("./models/order.model");
require("dotenv").config({});

const app = express();
const server = http.createServer(app);

app.use(express.json());
app.use(cookieParser());
initilizedSocket(server);

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://order-management-system-2hkt.vercel.app",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use("/api/user", userAuth);
app.use("/api/product", productsRoute);
app.use("/api/order", orderRoute);

app.use(globalErrorHandler);

const PORT = process.env.PORT || 5000;
(async () => {
  try {
    await createUserTable();
    await createProductTable();
    await createOrderTable();
    server.listen(PORT, () => {
      console.log(`Server is running on PORT: ${PORT}`);
    });
  } catch (err) {
    console.log(err.message);
    process.exit(1);
  }
})();
// connection()
//   .then(() => {
//     server.listen(PORT, () => {
//       console.log(`Server is running on PORT : ` + PORT);
//     });
//   })
//   .catch((error) => {
//     console.log(error.message);
//   });
