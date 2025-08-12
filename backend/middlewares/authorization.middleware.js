const jwt = require("jsonwebtoken");
require("dotenv").config({});

async function Authorization(req, res, next) {
  try {
    const token = req.cookies.token;
    

    if (!token) return res.status(400).json({ message: "Invalid Token" });

    const decodedJWT = jwt.verify(token, process.env.JWT_SECRET);

    if (!decodedJWT) return res.status(400).json({ message: "Invalid Token" });

    req.user_id = decodedJWT.userID;
    req.role = decodedJWT.role;
    console.log(req.user_id,"asdasdasd");

    next();
  } catch (error) {
    console.log(error.message);
    res.status(400).json({ message: "Internal server error" });
  }

}

module.exports ={Authorization}
