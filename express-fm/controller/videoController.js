const { Video } = require("../model");


exports.videolist = async (req, res) => {
  const { pageNum = 1, pageSize = 10 } = req.body || {};
  const videolist = await Video.find()
    .skip((pageNum - 1) * pageSize) // 计算跳过前面的多少条
    .limit(pageSize) // 限制页码数量
    .sort({ creatAt: -1 }) // 按照创建时间倒叙
    .populate('user', '_id username cover') // 返回用户信息
  const getVideoCount = await Video.countDocuments()
  res.status(200).json({ videolist, getVideoCount })
};

exports.video = async (req, res) => {
  const { videoId } = req.params // 查询的是_id
  const videoInfo = await Video.findById(videoId)
    .populate('user', '_id username cover') // 返回用户信息,第二个参数是筛选要返回的信息
  res.status(200).json(videoInfo)
};

exports.createvideo = async (req, res) => {
  const id = req.user.userInfo._id;
  const body = req.body;
  body.user = id;

  const videoModel = new Video(body);
  try {
    const dbBack = await videoModel.save();
    res.status(201).json({ dbBack });

  } catch (error) {
    res.status(500).json({ err: error })
  }

};