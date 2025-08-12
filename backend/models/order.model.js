// const { default: mongoose, Schema } = require("mongoose");

// const orderSchema = mongoose.Schema({
//   user_id: { type: Schema.Types.ObjectId },
//   order_id: { type: String },
//   name: { type: String },
//   user_address: { type: String },
//   product_name: { type: String },
//   product_id: { type: Schema.Types.ObjectId },
//   quantity: { type: Number, required: true, default: 0 },
//   payment_status: { type: Boolean, default: false },
//   order_status: {
//     type: String,
//     enum: ["Pending", "Placed", "Picked", "Shipped", "Delivered","Cancelled"],
//     default: "Pending",
//   },
//   is_cancelled: { type: Boolean, default: false },
//   total_price: { type: Number, default: 0 },
// });

// const OrderModel = mongoose.model("order", orderSchema);

// module.exports = { OrderModel };

const { pool } = require("../database/db");

async function createOrderTable() {
  try {
    // -------- This is the AI part ----------
    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'order_status_enum') THEN
          CREATE TYPE order_status_enum AS ENUM ('Pending','Placed','Picked','Shipped','Delivered','Cancelled');
        END IF;
      END$$;
    `);
    //------------END----------------

    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE SET NULL,
        order_id TEXT,
        name TEXT,
        user_address TEXT,
        product_name TEXT,
        product_id INT REFERENCES product(id) ON DELETE SET NULL,
        quantity INT NOT NULL DEFAULT 0,
        payment_status BOOLEAN DEFAULT FALSE,
        order_status order_status_enum DEFAULT 'Pending',
        is_cancelled BOOLEAN DEFAULT FALSE,
        total_price NUMERIC(10,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
  } catch (error) {
    console.log(error);
  }
}

module.exports = { createOrderTable };
