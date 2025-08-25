const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { prisma } = require("../models/prismaClient");

// Register a new user
async function createUser(req, res) {
  const { name, email, username, password } = req.body;

  if (!name || !email || !username || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, username, password: hashedPassword },
    });
    res.json({
      message: "User created",
      user: { id: user.id, username: user.username },
    });
  } catch (err) {
    res.status(400).json({ error: "Username or email already exists" });
  }
}

// Login an existing user using email
async function loginUser(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const access_token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ message: "Login successful", access_token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

// Get the currently logged-in user's info
async function getCurrentUser(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: { id: true, name: true, email: true, username: true },
  });

  if (!user) return res.sendStatus(404);
  res.json(user);
}

// Get user by Id
async function getUserById(req, res) {
  const { id } = req.params;

  try {
    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      select: { id: true, name: true, email: true, username: true, role: true },
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    res.json(user);
  } catch (err) {
    console.error("Get user by ID error:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

// Update user
async function updateUser(req, res) {
  const { id } = req.params;
  const { name, email, username, password } = req.body;

  try {
    const data = { name, email, username };

    if (password) {
      data.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: Number(id) },
      data,
      select: { id: true, name: true, email: true, username: true },
    });

    res.json({ message: "User updated", user: updatedUser });
  } catch (err) {
    console.error("Update user error:", err);
    res.status(400).json({ error: "Could not update user" });
  }
}

//Delete User by id
async function deleteUser(req, res) {
  const { id } = req.params;

  try {
    await prisma.user.delete({ where: { id: Number(id) } });
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Delete user error:", err);
    res.status(400).json({ error: "Could not delete user" });
  }
}

module.exports = {
  createUser,
  loginUser,
  getCurrentUser,
  getUserById,
  updateUser,
  deleteUser,
};
