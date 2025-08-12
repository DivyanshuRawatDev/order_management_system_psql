const { UserModel } = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { pool } = require("../database/db");

async function userSignup(req, res) {
  try {
    const { name, email, password, address, phone, role } = req.body;

    // const user = await UserModel.findOne({ email });
    const user = await pool.query(
      `SELECT 1 FROM users WHERE email = $1 LIMIT 1`,
      [email]
    );

    if (user.rowCount > 0) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // const newUser = await UserModel.create({
    //   name,
    //   email,
    //   password: hashedPassword,
    //   address,
    //   phone,
    //   role,
    // });

    const { rows } = await pool.query(
      `
          INSERT INTO users(name,email,password,address,phone,role)
          VALUES ($1,$2,$3,$4,$5,$6)
          RETURNING id,name,email,address,phone,role,created_at
      `,
      [name, email, hashedPassword, address, phone, role]
    );

    if (!rows.length)
      return res.status(400).json({ message: "Somthing went wrong" });

    // const { password: _, ...userWithoutPassword } = newUser._doc;

    return res.status(201).json({ message: "Signup success", data: rows[0] });
  } catch (error) {
    console.log(error.message);
    return res.status(400).json({ message: error.message });
  }
}

async function userLogin(req, res) {
  try {
    const { email, password } = req.body;

    // const user = await UserModel.findOne({ email });
    const user = await pool.query(
      `
        SELECT * FROM users WHERE email = $1 LIMIT 1
      `,
      [email]
    );

    if (!user.rowCount)
      return res.status(400).json({ message: "Wrong Credentials" });
  

    const checkHashedPassword = await bcrypt.compare(password, user.rows[0].password);

    if (!checkHashedPassword)
      return res.status(400).json({ message: "Wrong Credentials" });

    const { password: _, ...userWithoutPassword } = user.rows[0];
    

    const tokenValue = jwt.sign(
      { userID: user.rows[0].id, role: user.rows[0].role },
      process.env.JWT_SECRET || "default_secret",
      { expiresIn: "1d" }
    );

    res.cookie("token", tokenValue, {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res
      .status(200)
      .json({ message: "Login success", data: userWithoutPassword });
  } catch (error) {
    console.log(error.message);
    res.status(400).json({ message: "Internal server error" });
  }
}

const verifyUser = (req, res) => {
  try {
    return res.json({ message: "user verified", isVerified: true });
  } catch (error) {
    console.log(error.message);
    res.status(400).json({ message: "Internal server error" });
  }
};

async function userLogout(req, res) {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "None",
    });
    return res.status(200).json({ message: "Logged out." });
  } catch (error) {
    console.log(error.message);
    res.status(400).json({ message: "Internal server error" });
  }
}

module.exports = { userSignup, userLogin, verifyUser, userLogout };
