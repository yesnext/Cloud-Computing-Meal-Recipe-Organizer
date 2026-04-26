import User from "../models/User.js";
import bcrypt from "bcrypt";

export const getUser = async (req, res) => {
  try {
    const userID = req.user.id;
    const user = await User.findOne({ _id: userID }).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getUserByID = async (req, res) => {
  try {
    const { userID } = req.params;
    const user = await User.findById(userID).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getUserByEmail = async (req, res) => {
  try {
    const { email } = req.params;
    const user = await User.findOne({ email }).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(400)
        .json({ message: "User with this email already exists" });
    }
    const hashedPass = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPass,
    });
    res
      .status(201)
      .json({ success: true, data: { name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const editUser = async (req, res) => {
  try {
    const userID = req.user.id;
    const user = await User.findOne({ _id: userID });
    if (!user) {
      return res.status(404).json({ message: "User not Found" });
    }

    const updatedData = { ...req.body };
    if (updatedData.password) {
      updatedData.password = await bcrypt.hash(updatedData.password, 10);
    }
    const updatedUser = await User.findByIdAndUpdate(userID, updatedData, {
      returnDocument: "after",
      runValidators: true,
    });
    res.json({
      success: true,
      data: { name: updatedUser.name, email: updatedUser.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const userID = req.user.id;
    const user = await User.findOne({ _id: userID });
    if (!user) {
      return res.status(404).json({ message: "User not Found" });
    }
    await User.findByIdAndDelete(userID);
    res.json({ success: true, message: "User Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
