const express = require("express");
const router = express.Router();
const { verifyToken } = require("../util/jwt");
const videoController = require("../controller/videoController");
const vodController = require("../controller/vodController");
const { videoValidator } = require("../middleware/validator/videoValidator");

router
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
