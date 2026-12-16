/*
 Navicat Premium Dump Script

 Source Server         : mongo
 Source Server Type    : MongoDB
 Source Server Version : 90007 (9.0.7)
 Source Host           : localhost:27017
 Source Schema         : express-video

 Target Server Type    : MongoDB
 Target Server Version : 90007 (9.0.7)
 File Encoding         : 65001

 Date: 16/12/2026 17:19:35
*/


// ----------------------------
// Collection structure for subscribes
// ----------------------------
db.getCollection("subscribes").drop();
db.createCollection("subscribes");

// ----------------------------
// Documents of subscribes
// ----------------------------
db.getCollection("subscribes").insert([ {
    _id: ObjectId("6b20f8f44fa3f57196e042fe"),
    user: ObjectId("6b19f79323ac91197d182885"),
    channel: ObjectId("6b1f7996f19ec7db811850ac"),
    createAt: ISODate("2026-12-15T07:35:30.082Z"),
    updateAt: ISODate("2026-12-15T07:35:30.082Z"),
    __v: Int32("0")
} ]);
db.getCollection("subscribes").insert([ {
    _id: ObjectId("6b221240b8201be486ca4e12"),
    user: ObjectId("6b19f79323ac91197d182885"),
    channel: ObjectId("6b1f5e6c86622610b7d90e56"),
    createAt: ISODate("2026-12-16T04:20:34.856Z"),
    updateAt: ISODate("2026-12-16T04:20:34.856Z"),
    __v: Int32("0")
} ]);

// ----------------------------
// Collection structure for users
// ----------------------------
db.getCollection("users").drop();
db.createCollection("users");

// ----------------------------
// Documents of users
// ----------------------------
db.getCollection("users").insert([ {
    _id: ObjectId("6b19f79323ac91197d182885"),
    username: "lxq",
    email: "lxq@qq.com",
    password: "e10adc3949ba59abbe56e057f20f883e",
    phone: "15826266666",
    image: "51f4651afe6e096f6a367ac2588dfd42.jpg",
    createAt: ISODate("2026-12-10T00:45:54.45Z"),
    updateAt: ISODate("2026-12-10T00:45:54.45Z"),
    age: null,
    cover: null,
    channeldes: "test",
    __v: Int32("0")
} ]);
db.getCollection("users").insert([ {
    _id: ObjectId("6b1f7996f19ec7db811850ac"),
    username: "wjr",
    email: "wjr@qq.com",
    password: "e10adc3949ba59abbe56e057f20f883e",
    phone: "15826266667",
    image: null,
    createAt: ISODate("2026-12-14T05:03:35.088Z"),
    updateAt: ISODate("2026-12-14T05:03:35.088Z"),
    age: null,
    cover: null,
    channeldes: null,
    __v: Int32("0"),
    subscribeCount: Int32("1")
} ]);
db.getCollection("users").insert([ {
    _id: ObjectId("6b1f79def19ec7db811850ad"),
    username: "xyz",
    email: "xyz@qq.com",
    password: "e10adc3949ba59abbe56e057f20f883e",
    phone: "15826266669",
    image: null,
    createAt: ISODate("2026-12-14T05:03:35.088Z"),
    updateAt: ISODate("2026-12-14T05:03:35.088Z"),
    age: null,
    cover: null,
    channeldes: null,
    __v: Int32("0")
} ]);
db.getCollection("users").insert([ {
    _id: ObjectId("6b1f79fcf19ec7db811850ae"),
    username: "chanchan",
    email: "chanchan@qq.com",
    password: "e10adc3949ba59abbe56e057f20f883e",
    phone: "15826266668",
    image: null,
    createAt: ISODate("2026-12-14T05:03:35.088Z"),
    updateAt: ISODate("2026-12-14T05:03:35.088Z"),
    age: null,
    cover: null,
    channeldes: null,
    __v: Int32("0")
} ]);

// ----------------------------
// Collection structure for videocomments
// ----------------------------
db.getCollection("videocomments").drop();
db.createCollection("videocomments");

// ----------------------------
// Documents of videocomments
// ----------------------------
db.getCollection("videocomments").insert([ {
    _id: ObjectId("6b210f0c844186c97e44e9f2"),
    content: "评论222",
    video: ObjectId("6b1f5e6c86622610b7d90e56"),
    user: ObjectId("6b19f79323ac91197d182885"),
    createAt: ISODate("2026-12-15T09:39:47.332Z"),
    updateAt: ISODate("2026-12-15T09:39:47.332Z"),
    __v: Int32("0")
} ]);
db.getCollection("videocomments").insert([ {
    _id: ObjectId("6b210f11844186c97e44e9f3"),
    content: "评论333",
    video: ObjectId("6b1f5e6c86622610b7d90e56"),
    user: ObjectId("6b19f79323ac91197d182885"),
    createAt: ISODate("2026-12-15T09:39:47.332Z"),
    updateAt: ISODate("2026-12-15T09:39:47.332Z"),
    __v: Int32("0")
} ]);
db.getCollection("videocomments").insert([ {
    _id: ObjectId("6b210f16844186c97e44e9f4"),
    content: "评论444",
    video: ObjectId("6b1f5e6c86622610b7d90e56"),
    user: ObjectId("6b19f79323ac91197d182885"),
    createAt: ISODate("2026-12-15T09:39:47.332Z"),
    updateAt: ISODate("2026-12-15T09:39:47.332Z"),
    __v: Int32("0")
} ]);
db.getCollection("videocomments").insert([ {
    _id: ObjectId("6b212c9677c2df174528643a"),
    content: "评论444",
    video: ObjectId("6b1f5e6c86622610b7d90e56"),
    user: ObjectId("6b19f79323ac91197d182885"),
    createAt: ISODate("2026-12-15T12:02:43.129Z"),
    updateAt: ISODate("2026-12-15T12:02:43.129Z"),
    __v: Int32("0")
} ]);

// ----------------------------
// Collection structure for videolikes
// ----------------------------
db.getCollection("videolikes").drop();
db.createCollection("videolikes");

// ----------------------------
// Documents of videolikes
// ----------------------------
db.getCollection("videolikes").insert([ {
    _id: ObjectId("6b214158919e6326fd43efe9"),
    user: ObjectId("6b19f79323ac91197d182885"),
    video: ObjectId("6b1f5e6c86622610b7d90e56"),
    like: Int32("1"),
    createAt: ISODate("2026-12-15T13:31:26.042Z"),
    updateAt: ISODate("2026-12-15T13:31:26.042Z"),
    __v: Int32("0")
} ]);
db.getCollection("videolikes").insert([ {
    _id: ObjectId("6b21431bef6f749bd71f5a21"),
    user: ObjectId("6b19f79323ac91197d182885"),
    video: ObjectId("6b1f60a838c760ee8ee565b2"),
    like: Int32("1"),
    createAt: ISODate("2026-12-15T13:38:39.576Z"),
    updateAt: ISODate("2026-12-15T13:38:39.576Z"),
    __v: Int32("0")
} ]);

// ----------------------------
// Collection structure for videos
// ----------------------------
db.getCollection("videos").drop();
db.createCollection("videos");

// ----------------------------
// Documents of videos
// ----------------------------
db.getCollection("videos").insert([ {
    _id: ObjectId("6b1f5e6c86622610b7d90e56"),
    title: "视频名",
    vodvideoId: "test21323",
    user: ObjectId("6b19f79323ac91197d182885"),
    __v: Int32("0"),
    commentCount: Int32("5"),
    createAt: ISODate("2026-12-15T09:39:47.332Z"),
    updateAt: ISODate("2026-12-15T09:39:47.332Z"),
    dislikeCount: Int32("0"),
    likeCount: Int32("1")
} ]);
db.getCollection("videos").insert([ {
    _id: ObjectId("6b1f60a838c760ee8ee565b2"),
    title: "视频名",
    vodvideoId: "test21323",
    user: ObjectId("6b19f79323ac91197d182885"),
    __v: Int32("0"),
    commentCount: Int32("0"),
    createAt: ISODate("2026-12-15T13:38:39.576Z"),
    dislikeCount: Int32("0"),
    likeCount: Int32("1"),
    updateAt: ISODate("2026-12-15T13:38:39.576Z")
} ]);
db.getCollection("videos").insert([ {
    _id: ObjectId("6b1f65cb82e12f8f0a92af6c"),
    title: "标题",
    vodvideoId: "123123",
    user: ObjectId("6b19f79323ac91197d182885"),
    __v: Int32("0")
} ]);
db.getCollection("videos").insert([ {
    _id: ObjectId("6b1f65fe82e12f8f0a92af6d"),
    title: "视频1",
    vodvideoId: "80f869eaf76f71f18d0ee6e6d5480102",
    user: ObjectId("6b19f79323ac91197d182885"),
    __v: Int32("0")
} ]);
db.getCollection("videos").insert([ {
    _id: ObjectId("6b1f661882e12f8f0a92af6e"),
    title: "视频2",
    vodvideoId: "00e498e1f76f71f18180e6e6d4480102",
    user: ObjectId("6b19f79323ac91197d182885"),
    __v: Int32("0")
} ]);
db.getCollection("videos").insert([ {
    _id: ObjectId("6b1f662182e12f8f0a92af6f"),
    title: "视频3",
    vodvideoId: "200df0d7f76f71f18174f7e7e6480102",
    user: ObjectId("6b19f79323ac91197d182885"),
    __v: Int32("0")
} ]);
db.getCollection("videos").insert([ {
    _id: ObjectId("6b1f662c82e12f8f0a92af70"),
    title: "视频4",
    vodvideoId: "3015a641f76f71f18223e6e7c5780102",
    user: ObjectId("6b19f79323ac91197d182885"),
    __v: Int32("0")
} ]);
db.getCollection("videos").insert([ {
    _id: ObjectId("6b1f663782e12f8f0a92af71"),
    title: "视频5",
    vodvideoId: "907e7fd2f54771f19f72f6f6d4790102",
    user: ObjectId("6b19f79323ac91197d182885"),
    __v: Int32("0")
} ]);
