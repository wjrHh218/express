const fs = require('fs')
const { promisify } = require('util')
const { User } = require("../model");
const { createToken } = require("../util/jwt");
const rename = promisify(fs.rename)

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
  const id = req.user.userInfo._id
  // 返回的旧数据 
  const updateData = await User.findByIdAndUpdate(id, req.body, { new: true })
  console.log('updateData:', updateData);
  // res.send(req.body)
  res.status(202).json({ user: updateData })
}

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
  const { originalname, filename } = req.file || {}
  const fileArray = originalname.split('.')
  const fileType = fileArray[fileArray.length - 1]
  const fileNameNew = filename + '.' + fileType
  // console.log('fileNameNew', fileNameNew);
  try {
    await rename('./public/' + filename, './public/' + fileNameNew)
    res.status(201).json({ fileNameNew })
  } catch (error) {
    res.status(500).json({ err: error })
  }
}

exports.list = async (req, res) => {
  console.log(req.user);
  res.send("./user-list");
};

exports.delete = async (req, res) => {
  console.log(req.method);
  res.send("./user-delet");
};
