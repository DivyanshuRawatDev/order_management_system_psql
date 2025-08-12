const { default: mongoose } = require("mongoose");
const { generateOrderID } = require("../configs/common");
const { OrderModel } = require("../models/order.model");
const { ProductModel } = require("../models/product.model");
const { getIO } = require("../configs/socket");
const { pool } = require("../database/db");

async function userPlaceOrder(req, res) {
  // const session = await mongoose.startSession();

  try {
    // session.startTransaction();
    let {
      name,
      user_address,
      product_id,
      quantity,
      payment_status = false,
      total_price,
      order_status = "Pending",
      is_cancelled = false,
      product_name,
    } = req.body;
    const { user_id } = req;
    // console.log(req);

    if (
      name === undefined ||
      user_address === undefined ||
      product_id === undefined ||
      quantity === undefined ||
      total_price === undefined
    ) {
      console.log(name, user_address, product_id, quantity, total_price);
      return res.status(400).json({ message: "Missing required fields" });
    }

    // const product = await ProductModel.findOne({ _id: product_id }).session(
    //   session
    // );

    const product = await pool.query(
      `SELECT id, product_stock FROM product WHERE id = $1 LIMIT 1`,

      [product_id]
    );

    if (!product.rowCount) {
      // await session.abortTransaction();
      // session.endSession();
      return res.status(400).json({ message: "Something went wrong" });
    }

    if (product.rows[0].product_stock < quantity) {
      // await session.abortTransaction();
      return res.status(400).json({ message: "Out of stock" });
    }

    const order_id = generateOrderID();

    // const newOrder = new OrderModel({
    //   user_id,
    //   order_id,
    //   name,
    //   user_address,
    //   product_id,
    //   quantity,
    //   payment_status: false,
    //   order_status: "Pending",
    //   is_cancelled: false,
    //   total_price,
    //   product_name,
    // });
    console.log(user_id, "user");
    const newOrder = await pool.query(
      `
        INSERT INTO orders (user_id,order_id,name,quantity,user_address,product_id,payment_status,order_status,is_cancelled,total_price,product_name)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        RETURNING id,user_id,order_id,name,quantity,user_address,product_id,payment_status,order_status,is_cancelled,total_price,product_name;
      `,
      [
        user_id,
        order_id,
        name,
        quantity,
        user_address,
        product_id,
        payment_status,
        order_status,
        is_cancelled,
        total_price,
        product_name,
      ]
    );

    // await newOrder.save({ session });

    // product.product_stock -= quantity;
    // await product.save({ session });

    await pool.query(
      `
           UPDATE product
            SET product_stock = product_stock - $1
            WHERE id = $2
            AND product_stock >= $1
            RETURNING id, product_stock;
      `,
      [quantity, product_id]
    );

    // await session.commitTransaction();
    // session.endSession();

    res.status(201).json({
      message: "Order Placed! Wait for confirmation",
      data: newOrder.rows[0],
    });
  } catch (error) {
    // await session.abortTransaction();
    // session.endSession();
    console.log(error.message);
    res.status(400).json({ message: "Internal server error" });
  }
}

async function getAllOrders(req, res) {
  try {
    // const orders = await OrderModel.find({});
    const orders = await pool.query(`
          SELECT * FROM orders;   
      `);

    if (orders.rowCount == 0)
      return res.status(400).json({ message: "Something went wrong" });

    return res
      .status(200)
      .json({ message: "Fetched all orders", data: orders.rows });
  } catch (error) {
    console.log(error.message);
    res.status(400).json({ message: "Internal server error" });
  }
}

async function updatePayment(req, res) {
  try {
    const { order_id } = req.params;

    // const order = await OrderModel.findOne({ _id: order_id });
    const order = await pool.query(
      `
        SELECT * FROM orders WHERE id = $1 LIMIT 1; 
      `,
      [order_id]
    );

    if (order.rowCount == 0)
      return res.status(400).json({ message: "Something went wrong" });

    // order.payment_status = true;
    // await order.save();
    await pool.query(
      `
        UPDATE orders
        SET payment_status = true
        WHERE id = $1
      `,
      [order_id]
    );

    return res
      .status(200)
      .json({ message: "Payment updated", data: order.rows[0] });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ message: "Internal server error" });
  }
}

async function cancelOrder(req, res) {
  try {
    const { order_id } = req.params;

    // const order = await OrderModel.findOne({ _id: order_id });
    const order = await pool.query(
      `
      SELECT * FROM orders WHERE id = $1 LIMIT 1;   
      `,
      [order_id]
    );

    if (order.rowCount == 0)
      return res.status(400).json({ message: "Something went wrong" });

    // order.is_cancelled = true;
    // await order.save();

    await pool.query(
      `
        UPDATE orders
        SET  is_cancelled = true
        WHERE id = $1
        
      `,
      [order_id]
    );
    return res
      .status(200)
      .json({ message: "Order Cancelled", data: order.rows[0] });
  } catch (error) {
    console.log(error.message);
    return res.status(400).json({ message: "Internal server error" });
  }
}

async function confirmOrder(req, res) {
  try {
    const { order_id } = req.params;
    // const order = await OrderModel.findOne({ _id: order_id });

    const order = await pool.query(
      `
      SELECT * FROM orders WHERE id = $1 LIMIT 1;   
      `,
      [order_id]
    );

    if (order.rowCount == 0)
      return res.status(400).json({ message: "Something went wrong" });

    if (order.rows[0].payment_status === false)
      return res.status(400).json({ message: "Payment is not done" });

    // order.order_status = "Placed";
    // await order.save();

    const updatedOrder = await pool.query(
      `
        UPDATE orders
        SET order_status = 'Placed'
        WHERE id = $1
        RETURNING *;
      `,
      [order_id]
    );
    return res
      .status(200)
      .json({ message: "Order Confirmed", data: updatedOrder.rows[0] });
  } catch (error) {
    console.log(error.message);
    return res.status(400).json({ message: "Internal server error" });
  }
}

async function updateOrderStatus(req, res) {
  const io = getIO();
  try {
    const { order_id } = req.params;
    const { order_status } = req.body;
    // const order = await OrderModel.findOne({ _id: order_id });

    const order = await pool.query(
      `
        SELECT * FROM orders WHERE id = $1 LIMIT 1;
      `,
      [order_id]
    );

    if (order.rowCount == 0)
      return res.status(400).json({ message: "Something went wrong" });

    if (order.rows[0].payment_status === false)
      return res.status(400).json({ message: "Payment is not done" });

    // order.order_status = order_status;
    // await order.save();

    const updatedOrder = await pool.query(
      `
        UPDATE orders
        SET order_status = $1
        WHERE id = $2
        RETURNING *;
      `,
      [order_status, order_id]
    );

    io.to(order?.rows[0]?.user_id).emit("updated_status", {
      order: order?.rows[0],
    });
    return res
      .status(200)
      .json({ message: "Order Status Updated", data: updatedOrder.rows[0] });
  } catch (error) {
    console.log(error.message);
    return res.status(400).json({ message: "Internal server error" });
  }
}

async function trackOrderId(req, res) {
  try {
    const { order_id } = req.params;

    // const order = await OrderModel.findOne({ order_id: order_id });

    const order = await pool.query(
      `
        SELECT * FROM orders WHERE order_id = $1 LIMIT 1;
      `,
      [order_id]
    );

    if (order.rowCount == 0 )
      return res.status(400).json({ message: "Something went wrong" });

    return res
      .status(200)
      .json({ message: "Order details fetched", data: order.rows[0] });
  } catch (error) {
    console.log(error.message);
    return res.status(400).json({ message: "Internal server error" });
  }
}

module.exports = {
  userPlaceOrder,
  getAllOrders,
  updatePayment,
  cancelOrder,
  confirmOrder,
  updateOrderStatus,
  trackOrderId,
};
