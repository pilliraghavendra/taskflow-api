const taskService = require('../services/taskService');
const asyncHandler = require('../utils/asyncHandler');

const listTasks = asyncHandler(async (req, res) => {
  const result = await taskService.listTasks(req.user, req.query);
  res.status(200).json({
    status: 200,
    message: 'Tasks retrieved',
    data: result,
  });
});

const getTask = asyncHandler(async (req, res) => {
  const task = await taskService.getTask(req.task);
  res.status(200).json({
    status: 200,
    message: 'Task retrieved',
    data: task,
  });
});

const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user, req.body);
  res.status(201).json({
    status: 201,
    message: 'Task created',
    data: task,
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.user, req.task, req.body);
  res.status(200).json({
    status: 200,
    message: 'Task updated',
    data: task,
  });
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await taskService.updateTaskStatus(
    req.user,
    req.task,
    req.body.status
  );
  res.status(200).json({
    status: 200,
    message: 'Task status updated',
    data: task,
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.user, req.task);
  res.status(200).json({
    status: 200,
    message: 'Task deleted',
  });
});

module.exports = {
  listTasks,
  getTask,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
