const router = require("express").Router();
const protect = require("../middleware/protect");
const { listUsers } = require("../controllers/userController");

router.get("/", protect, listUsers);
module.exports = router;
