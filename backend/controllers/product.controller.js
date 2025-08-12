const { pool } = require("../database/db");
const { ProductModel } = require("../models/product.model");

async function addProduct(req, res) {
  try {
    const {
      product_name,
      product_stock,
      product_img,
      product_category,
      product_price,
    } = req.body;

    // const newProduct = await ProductModel.create({
    //   product_name,
    //   product_stock,
    //   product_img,
    //   product_category,
    //   product_price,
    // });

    const newProduct = await pool.query(
      `
        INSERT INTO product(product_name,product_stock,product_img,product_category,product_price)
        VALUES ($1,$2,$3,$4,$5)
        RETURNING id,product_name,product_stock,product_img,product_category,product_price;
      `,
      [
        product_name,
        product_stock,
        product_img,
        product_category,
        product_price,
      ]
    );

    if (newProduct.rows[0].length)
      return res.status(400).json({ message: "Something went wrong!" });

    return res
      .status(201)
      .json({ message: "Product added", data: newProduct.rows[0] });
  } catch (error) {
    console.log(error.message);
  }
}

async function getAllProducts(req, res) {
  try {
    // const allProducts = await ProductModel.find({});
    const allProducts = await pool.query(
      `
      SELECT * FROM product;
      `
    )
    console.log(allProducts.rows)
    if (!allProducts.rowCount)
      return res.status(400).json({ message: "Something went wrong!" });

    return res
      .status(200)
      .json({ message: "Product feteched", data: allProducts.rows });
  } catch (error) {
    console.log(error.message);
    res.status(400).json({ message: "Internal server error" });
  }
}

async function updateProductStock(req, res) {
  try {
    const { product_id } = req.params;
    const { stock_inc } = req.body;

    const product = await ProductModel.findOne({ _id: product_id });
    if (!product)
      return res.status(400).json({ message: "Something went wrong!" });

    product.product_stock += stock_inc;
    await product.save();

    return res.status(200).json({ message: "Stock Updated", data: product });
  } catch (error) {
    console.log(error.message);
    res.status(400).json({ message: "Internal server error" });
  }
}

module.exports = { addProduct, getAllProducts, updateProductStock };
