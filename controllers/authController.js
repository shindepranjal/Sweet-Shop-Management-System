// const User = require("../models/User");
// const bcrypt = require("bcrypt");
// const jwt = require("jsonwebtoken");
// const { registerUser, loginUser } = require("../services/authService");

// exports.register = async (req,res) => {
//     try {
//         const token = await registerUser(req.body);
//         res.status(201).json({token});
//     } catch (error) {
//         res.status(400).json({message:error.message});
//     }
// }

// exports.login = async (req,res)=>{
//     try {
//         const token = await loginUser(req.body);
//         res.status(200).json({token});
//     } catch (error) {
//         console.error(error.message);
//         res.status(400).json({message: error.message});
//     }
// }


const { registerUser, loginUser } = require("../services/authService");

// Register a new user
exports.register = async (req, res) => {
  try {
    const token = await registerUser(req.body);
    res.status(201).json({ token });
  } catch (error) {
    console.error("Register error:", error.message);
    res.status(400).json({ message: error.message });
  }
};

// Login existing user
exports.login = async (req, res) => {
  try {
    const token = await loginUser(req.body);
    res.status(200).json({ token });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(400).json({ message: error.message });
  }
};

