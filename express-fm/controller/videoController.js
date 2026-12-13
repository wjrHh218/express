exports.list = async (req, res) => {
  console.log(req);
  res.send("./user-list");
};

exports.createvideo = async (req, res) => {
  res.send(req.body);
};