const express = require("express");
const { getUsers, createUser, deleteUser,updateUser,handlestatus,handlefilter } = require("../controllers/userController");

const router = express.Router();

router.get("/updatedfilter/:data", handlefilter);
router.put("/updatedstatus/:id", handlestatus);

router.get("/", getUsers);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

module.exports = router;