const fs = require("fs");
const { promisify } = require("util");
const lodash = require("lodash");
const { User, Subscribe } = require("../model");
const { createToken } = require("../util/jwt");
const rename = promisify(fs.rename);

exports.getchannel = async (req, res) => {
  let channelList = await Subscribe.find({
    channel: req.user.userInfo._id,
  }).populate("user");
  channelList = channelList.map(item => {
    return {
      ...lodash.pick(item.channel, [
        "_id",
        "username",
        "image",
        "subscribeCount",
        "cover",
        "channeldes",
      ]),
    }
  })
  res.status(200).json(channelList);
};

exports.getsubscribe = async (req, res) => {
  let subscribeList = await Subscribe.find({
    user: req.params.userId,
  }).populate("channel");
  subscribeList = subscribeList.map(item => {
    return {
      ...lodash.pick(item.channel, [
        "_id",
        "username",
        "image",
        "subscribeCount",
        "cover",
        "channeldes",
      ]),
    }
  })
  res.status(200).json(subscribeList);
};
// 获取关注信息
exports.getuser = async (req, res) => {
  let isSubscribe = false;
  const { userId } = req.params;
  const user = req.user.userInfo._id;
  if (req.user) {
    const record = await Subscribe.findOne({
      channel: userId,
      user,
    });
    if (record) {
      isSubscribe = true;
    }

    const userInfo = await User.findById(userId);

    res.status(200).json({
      ...lodash.pick(userInfo, [
        "_id",
        "username",
        "image",
        "subscribeCount",
        "cover",
        "channeldes",
      ]),
      isSubscribe,
    });
  }
};
// 用户关注
// 自己不能关注自己，被关注的粉丝+1
exports.subscribe = async (req, res) => {
  const userId = req.user.userInfo._id; // 当前登陆用户的id
  const { userId: channelId } = req.params;
  if (channelId === userId) {
    return res.status(401).json({ err: "不能关注自己" });
  }
  const record = await Subscribe.findOne({
    user: userId,
    channel: channelId,
  });

  if (!record) {
    await new Subscribe({
      user: userId,
      channel: channelId,
    }).save();
    const user = await User.findById(channelId);
    user.subscribeCount++;
    await user.save();
    res.status(200).json({ msg: "关注成功" });
  } else {
    res.status(401).json({ msg: "已经关注过" });
  }
};
// 取消关注
exports.unsubscribe = async (req, res) => {
  const userId = req.user.userInfo._id; // 当前登陆用户的id
  const { userId: channelId } = req.params;
  if (channelId === userId) {
    return res.status(401).json({ err: "不能取消关注自己" });
  }
  const record = await Subscribe.findOne({
    user: userId,
    channel: channelId,
  });

  if (record) {
    // Mongoose 7.x 版本彻底移除了文档实例的 remove() 方法。从 Mongoose 6.x 开始它就被标记为废弃
    // await record.remove(); //remove 已弃用
    await record.deleteOne(); //deleteOne
    const user = await User.findById(channelId);
    user.subscribeCount--;
    await user.save();
    res.status(200).json({ msg: "取消关注成功", user });
  } else {
    res.status(200).json({ msg: "还未关注" });
  }
};
// 用户注册
exports.register = async (req, res) => {
  // console.log(req.body);
  // return
  const userModel = new User(req.body);
  const dbBack = await userModel.save();
  const user = dbBack.toJSON();
  delete user.password;
  res.status(201).json({ user });
};

// 用户登录
exports.login = async (req, res) => {
  // 数据库数据验证
  // 链接数据库查询
  let dbBack = await User.findOne(req.body);
  if (!dbBack) {
    return res.status(402).json({ error: "邮箱或密码不正确" });
  }
  dbBack = dbBack.toJSON();
  dbBack.token = await createToken(dbBack);
  res.status(200).json(dbBack);
};

// 用户修改
exports.update = async (req, res) => {
  // console.log(req.user.userInfo)
  const id = req.user.userInfo._id;
  // 返回的旧数据
  const updateData = await User.findByIdAndUpdate(id, req.body, { new: true });
  console.log("updateData:", updateData);
  // res.send(req.body)
  res.status(202).json({ user: updateData });
};

// 用户头像上传
exports.headImg = async (req, res) => {
  // console.log(req.file)
  // {                     g',
  //   fieldname: 'headImg'5ec04faf57a2dc12e978c4b2ef7',
  // ,                     /',
  //   originalname: '666664faf57a2dc12e978c4b2ef7',
  // 6 - å\x89¯æ\x9C¬ (4) -
  //  å\x89¯æ\x9C¬.jpg',
  //   encoding: '7bit',
  //   mimetype: 'image/jpeg',
  //   path: 'public\\f6ac15ec04faf57a2dc12e978c4b2ef7',
  //   destination: 'public/',
  //   filename: 'f6ac15ec04faf57a2dc12e978c4b2ef7',
  //   size: 1516
  // }
  const { originalname, filename } = req.file || {};
  const fileArray = originalname.split(".");
  const fileType = fileArray[fileArray.length - 1];
  const fileNameNew = filename + "." + fileType;
  // console.log('fileNameNew', fileNameNew);
  try {
    await rename("./public/" + filename, "./public/" + fileNameNew);
    res.status(201).json({ fileNameNew });
  } catch (error) {
    res.status(500).json({ err: error });
  }
};

exports.list = async (req, res) => {
  console.log(req.user);
  res.send("./user-list");
};

exports.delete = async (req, res) => {
  console.log(req.method);
  res.send("./user-delet");
};
