const { body } = require("express-validator");
const validate = require("./errorBack");
const { User } = require("../../model/index");

module.exports.videoValidator = validate([
  body("title")
    .notEmpty()
    .withMessage("视频名不能为空")
    .bail()
    .isLength({ max: 20 })
    .withMessage("视频名长度不能小于3")
    .bail(),
  body("vodvideoId")
    .notEmpty()
    .withMessage("vodID不能为空")
    .bail()
]);
