
import Task from "../models/Task.js";

// 1. CREATE TASK
export const createTask = async (req, res) => {
  try {
    const { title, description, status, dueDate } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required."
      });
    }

    const task = await Task.create({
      title: title.trim(),
      description,
      status,
      dueDate: dueDate || null,
      authorId: req.user._id
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully.",
      task
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. GET ALL USER TASKS
export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      authorId: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 3. UPDATE TASK
export const updateTask = async (req, res) => {
  try {
    const { title, description, status, dueDate } = req.body;

    const task = await Task.findOne({
      _id: req.params.id,
      authorId: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found or access denied."
      });
    }

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate || null;

    await task.save();

    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      task
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};


// 4. DELETE TASK
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      authorId: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found or access denied."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully."
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
