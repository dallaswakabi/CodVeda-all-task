const router = require("express").Router();
const protect = require("../middleware/protect");
const { getConversation } = require("../controllers/messageController");

router.get("/:userId", protect, getConversation);
module.exports = router;
