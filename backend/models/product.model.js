// const { default: mongoose } = require("mongoose");

const { pool } = require("../database/db");

// const productSchema = mongoose.Schema({
//   product_name: { type: String, required: true },
//   product_stock: { type: Number, required: true },
//   product_img: { type: String, required: true },
//   product_category: { type: String, required: true },
//   product_price: { type: String, required: true },
// });

// const ProductModel = mongoose.model("product", productSchema);

// module.exports = { ProductModel };

async function createProductTable(){
  try {
    const query = `
        CREATE TABLE IF NOT EXISTS product (id SERIAL PRIMARY KEY,
        product_name TEXT NOT NULL,
        product_stock INT NOT NULL,
        product_img TEXT NOT NULL,
        product_category TEXT NOT NULL,
        product_price TEXT NOT NULL)
      `
    await pool.query(query)
  } catch (error) {
    console.log(error.message);
  }
}

module.exports = {createProductTable}