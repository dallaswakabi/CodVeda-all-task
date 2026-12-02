const express = require("express");
const {protect,authorize} = require("../middleware/authMiddleware");
const { deleteUser, getUsers, updateUser, getUserById, createUser } = require("../controllers/userController");

const router = express.Router();

// add users by Admin
router.post('/dashboard/user/addUser',createUser)
// get all users and count users
router.get('/dashboard/user/getAll',protect,authorize("admin"),getUsers)
// get single user
router.get("/dashboard/user/getSingle",protect,authorize("admin"),getUserById)
// update user
router.put('/dashboard/user/update',protect,authorize("admin"),updateUser)
// delete user 
router.delete("/delete-user/:id",protect,authorize("admin"),deleteUser)

module.exports = router;
