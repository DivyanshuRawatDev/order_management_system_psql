async function isAdmin(req, res, next) {
  try {
    const role = req.role;

    if (!role) return res.status(400).json({ message: "Something went wrong" });

    if (role !== "admin")
      return res.status(403).json({ message: "Access denied: Admins only" });

    next();
  } catch (error) {
    res.status(400).json({ message: "Internal server error" });
    console.log(error.message);
  }
}

module.exports = { isAdmin };
