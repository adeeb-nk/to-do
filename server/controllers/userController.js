const mongoose = require("mongoose");
const Task = require("../models/User");

// Get all tasks
const getUsers = async (req, res) => {
  try {
    const tasks = await Task.find();
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a task
const createUser = async (req, res) => {
  const { title, isCom } = req.body;
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ message: "Task title is required" });
  }
  try {
    const newTask = new Task({
      title: title.trim(),
      isCom: Boolean(isCom),
    });
    await newTask.save();
    res.status(201).json(newTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update a task
const updateUser = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid task ID" });
  }

  const { title, isCom } = req.body;
  const updateFields = {};

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Task title cannot be empty" });
    }
    updateFields.title = title.trim();
  }

  if (isCom !== undefined) {
    updateFields.isCom = Boolean(isCom);
  }

  if (Object.keys(updateFields).length === 0) {
    return res.status(400).json({ message: "No fields provided to update" });
  }

  try {
    const updatedTask = await Task.findByIdAndUpdate(
      id,
      updateFields,
      { new: true, runValidators: true }
    );
    if (!updatedTask) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete a task
const deleteUser = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid task ID" });
  }
  try {
    const deletedTask = await Task.findByIdAndDelete(id);
    if (!deletedTask) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Toggle task completion status
const handlestatus = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid task ID" });
  }
  try {
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    task.isCom = !task.isCom;
    await task.save();
    res.status(200).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Filter tasks by status
const handlefilter = async (req, res) => {
  const filter = (req.params.data || "all").toLowerCase();

  try {
    let tasks;
    if (filter === "pending") {
      tasks = await Task.find({ isCom: false });
    } else if (filter === "completed") {
      tasks = await Task.find({ isCom: true });
    } else {
      tasks = await Task.find();
    }
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  handlestatus,
  handlefilter,
};



