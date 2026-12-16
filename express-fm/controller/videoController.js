const { Video, Videocomment, Videolike, Subscribe } = require("../model");

exports.likeList = async (req, res) => {
  const { pageNum = 1, pageSize = 10 } = req.body;
  const user = req.user.userInfo._id;
  const likes = await Videolike.find({ like: 1, user })
    .skip((pageNum - 1) * pageSize)
    .limit(pageSize)
    .populate('video', '_id title vodvideoId user')
  const likeCount = await Videolike.countDocuments({ like: 1, user })
  res.status(200).json({ likes, likeCount })
};

exports.dislike = async (req, res) => {
  const { videoId } = req.params;
  const userId = req.user.userInfo._id
  const videoInfo = await Video.findById(videoId)
  if (!videoInfo) {
    return res.status(404).json({ err: "没有该视频" })
  }
  const doc = await Videolike.findOne({ user: userId, video: videoId })

  let disLike = true;
  if (doc && doc.like === -1) {
    await doc.deleteOne()
  } else if (doc && doc.like === 1) {
    dov.like = -1;
    disLike = false
    await doc.save()
  } else {
    await new Videolike({
      user: userId,
      video: videoId,
      like: -1
    }).save()
    disLike = false
  }
  videoInfo.likeCount = await Videolike.countDocuments(
    {
      video: videoId,
      like: 1
    }
  )

  videoInfo.dislikeCount = await Videolike.countDocuments(
    {
      video: videoId,
      like: -1
    }
  )
  videoInfo.save()

  res.status(200).json({ ...videoInfo.toJSON(), disLike })
};

exports.like = async (req, res) => {
  const { videoId } = req.params;
  const userId = req.user.userInfo._id
  const videoInfo = await Video.findById(videoId)
  if (!videoInfo) {
    return res.status(404).json({ err: "没有该视频" })
  }
  const doc = await Videolike.findOne({ user: userId, video: videoId })

  let isLike = true;
  if (doc && doc.like === 1) {
    await doc.deleteOne()
    isLike = false;
  } else if (doc && doc.like === -1) {
    doc.like = 1;
    await doc.save()
  } else {
    await new Videolike({
      user: userId,
      video: videoId,
      like: 1
    }).save()
  }
  videoInfo.likeCount = await Videolike.countDocuments(
    {
      video: videoId,
      like: 1
    }
  )

  videoInfo.dislikeCount = await Videolike.countDocuments(
    {
      video: videoId,
      like: -1
    }
  )
  videoInfo.save()

  res.status(200).json({ ...videoInfo.toJSON(), isLike })
};

exports.deletecomment = async (req, res) => {
  const { videoId, commentId } = req.params;
  const videoInfo = await Video.findById(videoId)
  if (!videoInfo) {
    return res.status(404).json({ err: "视频不存在" })
  }
  const commentInfo = await Videocomment.findById(commentId)
  console.log(commentInfo);

  if (!commentInfo) {
    return res.status(404).json({ err: "不存在评论" })
  }

  if (!commentInfo.user.equals(req.user.userInfo._id)) {
    return res.status(403).json({ err: "评论不可删除" })
  }
  await commentInfo.deleteOne()
  videoInfo.commentCount--;
  await videoInfo.save()
  res.status(200).json({ msg: "删除成功" })
};

exports.commentlist = async (req, res) => {
  const { videoId } = req.params;
  const { pageNum = 1, pageSize = 10 } = req.body;
  const comments = await Videocomment.find({ video: videoId }).skip((pageNum - 1) * pageSize).limit(pageSize).populate('user', '_id username image')
  const total = await Videocomment.countDocuments({ video: videoId })
  res.status(201).json({ ...comments, total })
};


exports.comment = async (req, res) => {
  const { videoId } = req.params;
  const videoInfo = await Video.findById(videoId);
  if (!videoInfo) {
    return res.status(404).json({ err: '视频不存在' })
  }
  const comment = await Videocomment({
    content: req.body.content,
    video: videoId,
    user: req.user.userInfo._id,
  }).save()
  videoInfo.commentCount++;
  await videoInfo.save();
  res.status(201).json(comment)
};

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
  let videoInfo = await Video.findById(videoId)
    .populate('user', '_id username cover') // 返回用户信息,第二个参数是筛选要返回的信息

  videoInfo = videoInfo.toJSON()
  videoInfo.islike = false;
  videoInfo.disislike = false;
  videoInfo.isSubscribe = false;
  if (req.user.userInfo) {
    const userId = req.user.userInfo._id
    if (await Videolike.findOne({ user: userId, video: videoId, like: 1 })) {
      videoInfo.islike = true;
    }
    if (await Videolike.findOne({ user: userId, video: videoId, like: -1 })) {
      videoInfo.disislike = true;
    }
    if (await Subscribe.findOne({ user: userId, channel: videoInfo._id })) {
      videoInfo.isSubscribe = true;
    }
  }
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