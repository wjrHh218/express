const { Video } = require('../model');

var RPCClient = require('@alicloud/pop-core').RPCClient;

function initMtsClient(regionId = 'cn-shanghai') {
    var client = new RPCClient({
        accessKeyId: process.env.ALIBABA_CLOUD_ACCESS_KEY_ID,
        accessKeySecret: process.env.ALIBABA_CLOUD_ACCESS_KEY_SECRET,
        endpoint: 'http://vod.' + regionId + '.aliyuncs.com',
        apiVersion: '2017-03-21'
    });
    return client;
}

exports.getvod = async (req, res) => {
    var client = initMtsClient()
    const vodBack = await client.request('CreateUploadVideo', {
        Title: 'this is a sample',
        FileName: 'filename.mp4'
    }, {})
    res.status(200).json({ vod: vodBack })
};
