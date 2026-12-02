const DataLoader = require("dataloader");
const User = require("../models/User");

function createLoaders() {
  return {
    userById: new DataLoader(async ids => {
      const users = await User.find({ _id: { $in: ids } })
        .select("_id name email role createdAt")
        .lean();
      const byId = new Map(users.map(user => [String(user._id), user]));
      return ids.map(id => byId.get(String(id)) || null);
    })
  };
}

module.exports = { createLoaders };