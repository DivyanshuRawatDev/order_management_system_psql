// const { default: mongoose } = require("mongoose");

// const userSchema = mongoose.Schema({
//   name: { type: String, required: [true, "Name is required"] },
//   email: {
//     type: String,
//     unique: true,
//     required: [true, "Email is required"],
//   },
//   password: { type: String, required: [true, "Password is required"] },
//   address: { type: String, required: [true, "Address is required"] },
//   phone: { type: Number, required: [true, "Phone is required"] },
//   role: {
//     type: String,
//     enum: ["admin", "user"],
//     default: "user",
//   },
// });

// const UserModel = mongoose.model("user", userSchema);

// module.exports = { UserModel };

const {pool} = require("../database/db");

async function createUserTable() {
  try {
    const query = `
      CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        address TEXT NOT NULL,
        phone TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin','user')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await pool.query(query);
  } catch (error) {
    console.log(error);
  }
}

module.exports = { createUserTable };
