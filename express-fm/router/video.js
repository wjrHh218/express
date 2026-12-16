const express = require("express");
const router = express.Router();
const { verifyToken } = require("../util/jwt");
const videoController = require("../controller/videoController");
const vodController = require("../controller/vodController");
const { videoValidator } = require("../middleware/validator/videoValidator");

router
  // 作业1，修改视频的信息，2，删除视频
  .post("/likeList", verifyToken(), videoController.likeList)
  .get("/dislike/:videoId", verifyToken(), videoController.dislike)
  .get("/like/:videoId", verifyToken(), videoController.like)
  .delete("/deletecomment/:videoId/:commentId", verifyToken(), videoController.deletecomment)
  .post("/commentlist/:videoId", verifyToken(), videoController.commentlist)
  .post("/comment/:videoId", verifyToken(), videoController.comment)
  .post("/videolist", videoController.videolist)
  .get("/getvod", verifyToken(), vodController.getvod)
  .get("/video/:videoId", verifyToken(false), videoController.video)
  .post(
    "/createvideo",
    verifyToken(),
    videoValidator,
    videoController.createvideo,
  );

module.exports = router;
