import User from "../models/User.js";

export const getUser = async (req, res) => {
  try {
    const userID = req.user.id;
    const user = await User.findOne({ _id: userID });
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
    const user = await User.create({
      name,
      email,
      password, //TODO Make the passwords more secure, they can't stay plaintext like that
    });
    res.status(201).json({ success: true, data: user });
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

    //TODO Change this when implementing Secure Passwords
    const updatedUser = await User.findByIdAndUpdate(userID, req.body, {
      new: true,
      runValidators: true,
    });
    res.json({ success: true, data: updatedUser });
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
