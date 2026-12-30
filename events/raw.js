const { handleRawVerify } = require("../utils/verifySync");

module.exports = {
    name: "raw",
    async execute(packet, client) {
        await handleRawVerify(packet, client);
    }
};
