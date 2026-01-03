const jwt = require("jsonwebtoken");

exports.auth = async (req, res, next) => {
  try {
    let token =
      req.cookies?.token ||
      req.body?.token ||
      req.header("Authorization");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token is missing",
      });
    }

    // Remove Bearer prefix if present
    if (token.startsWith("Bearer ")) {
      token = token.slice(7).trim();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Token is invalid",
      });
    }
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong while validating the token",
    });
  }
};
