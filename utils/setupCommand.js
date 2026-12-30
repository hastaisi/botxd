const { errorStay, successStay, warnStay } = require("../utils/embed");

const RESET = new Set(["kaldır", "kaldir", "sil", "reset", "kapat", "temizle"]);

function isResetArg(args) {
    return RESET.has(String(args[0] || "").toLowerCase());
}

async function runSetupCommand(message, args, options) {
    if (options.deny(message, errorStay)) return;

    if (isResetArg(args)) {
        await options.clear();
        return successStay(message, options.cleared);
    }

    const value = await options.resolve(message, args);
    if (value === "missing") {
        return warnStay(message, options.usage);
    }
    if (value === "invalid") {
        return warnStay(message, options.invalid);
    }

    await options.save(value);
    return successStay(message, options.saved(value));
}

module.exports = {
    isResetArg,
    runSetupCommand
};
