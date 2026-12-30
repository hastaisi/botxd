const { sendWatchUpdate } = require("../utils/activityWatch");

module.exports = {
    name: "presenceUpdate",
    async execute(oldPresence, newPresence) {
        await sendWatchUpdate(newPresence?.client, newPresence);
    }
};
