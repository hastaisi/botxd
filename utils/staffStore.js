const fs = require("fs");
const path = require("path");
const { Staff } = require("../schemas/staff");

const jsonPath = path.join(__dirname, "..", "data", "staff.json");
const cache = new Map();

function emptyStaff() {
    return { roles: [], users: [] };
}

function readJsonStaff() {
    try {
        const raw = fs.readFileSync(jsonPath, "utf8");
        const data = JSON.parse(raw);
        return {
            roles: Array.isArray(data.roles) ? data.roles.map(String) : [],
            users: Array.isArray(data.users) ? data.users.map(String) : []
        };
    } catch {
        return emptyStaff();
    }
}

function setCache(guildId, data) {
    cache.set(String(guildId), {
        roles: [...new Set((data.roles || []).map(String))],
        users: [...new Set((data.users || []).map(String))]
    });
}

function getStaff(guildId) {
    const stored = cache.get(String(guildId)) || emptyStaff();
    return {
        roles: [...stored.roles],
        users: [...stored.users]
    };
}

async function loadStaffCache() {
    const docs = await Staff.find().lean();
    cache.clear();
    for (const doc of docs) {
        setCache(doc.guildId, doc);
    }
}

async function getOrCreate(guildId) {
    const id = String(guildId);
    let doc = await Staff.findOne({ guildId: id });
    if (!doc) {
        doc = await Staff.create({ guildId: id, roles: [], users: [] });
    }
    setCache(id, doc);
    return doc;
}

async function addStaff(guildId, { roleIds = [], userIds = [] }) {
    const doc = await getOrCreate(guildId);
    const added = { roles: [], users: [] };

    for (const id of roleIds.map(String)) {
        if (!doc.roles.includes(id)) {
            doc.roles.push(id);
            added.roles.push(id);
        }
    }

    for (const id of userIds.map(String)) {
        if (!doc.users.includes(id)) {
            doc.users.push(id);
            added.users.push(id);
        }
    }

    await doc.save();
    setCache(guildId, doc);
    return { added };
}

async function removeStaff(guildId, { roleIds = [], userIds = [] }) {
    const doc = await getOrCreate(guildId);
    const removed = { roles: [], users: [] };

    for (const id of roleIds.map(String)) {
        const before = doc.roles.length;
        doc.roles = doc.roles.filter((item) => item !== id);
        if (doc.roles.length !== before) removed.roles.push(id);
    }

    for (const id of userIds.map(String)) {
        const before = doc.users.length;
        doc.users = doc.users.filter((item) => item !== id);
        if (doc.users.length !== before) removed.users.push(id);
    }

    await doc.save();
    setCache(guildId, doc);
    return { removed };
}

async function setStaffRoles(guildId, roleIds) {
    const doc = await getOrCreate(guildId);
    doc.roles = [...new Set((roleIds || []).map(String))];
    await doc.save();
    setCache(guildId, doc);
    return getStaff(guildId);
}

async function setStaffUsers(guildId, userIds) {
    const doc = await getOrCreate(guildId);
    doc.users = [...new Set((userIds || []).map(String))];
    await doc.save();
    setCache(guildId, doc);
    return getStaff(guildId);
}

async function migrateJsonStaff(guildIds) {
    const json = readJsonStaff();
    if (!json.roles.length && !json.users.length) return 0;

    let count = 0;
    for (const guildId of guildIds) {
        const result = await addStaff(guildId, {
            roleIds: json.roles,
            userIds: json.users
        });
        count += result.added.roles.length + result.added.users.length;
    }
    return count;
}

module.exports = {
    getStaff,
    loadStaffCache,
    addStaff,
    removeStaff,
    setStaffRoles,
    setStaffUsers,
    migrateJsonStaff
};
