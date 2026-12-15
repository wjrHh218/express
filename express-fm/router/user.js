const express = require("express");
const router = express.Router();
const userController = require("../controller/userController");
const validator = require("../middleware/validator/userValidator");
const { verifyToken } = require("../util/jwt");
const multer = require("multer");
const upload = multer({ dest: "public/" });

router
  .get("/getchannel", verifyToken(), userController.getchannel) // 查看登陆人粉丝
  .get("/getsubscribe/:userId", userController.getsubscribe) // 查看关注
  .get("/getuser/:userId", verifyToken(false), userController.getuser) // 查看关注人信息
  .get("/subscribe/:userId", verifyToken(), userController.subscribe) // 关注
  .get("/unsubscribe/:userId", verifyToken(), userController.unsubscribe) // 取消关注
  .post("/registers", validator.register, userController.register)
  .post("/logins", validator.login, userController.login)
  .get("/lists", verifyToken(), userController.list)
  .put("/", verifyToken(), validator.update, userController.update)
  .post(
    "/headImg",
    verifyToken(),
    upload.single("headImg"),
    userController.headImg,
  )
  .delete("/", userController.delete);

module.exports = router;
