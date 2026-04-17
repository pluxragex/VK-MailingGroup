const fs = require("node:fs");
const yaml = require("js-yaml");
const { saveResource } = require("../util/fileUtil");

function normalizeAttachmentList(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((entry) => String(entry)).slice(0, 10);
}

function loadConfig(configPath) {
  if (!fs.existsSync(configPath)) {
    saveResource("config.yml", configPath);
    console.info("Config file created. Fill it and restart script.");
    return null;
  }

  const raw = fs.readFileSync(configPath, "utf8");
  const parsed = yaml.load(raw) || {};

  const attachments = parsed.attachments || {};
  return {
    token: String(parsed.token || ""),
    message: String(parsed.message || "")
      .replace(/\r?\n/g, "<br>")
      .replace(/"/g, "&#8221;"),
    attachments: {
      PHOTO: normalizeAttachmentList(attachments.photo),
      WALL: normalizeAttachmentList(attachments.wall)
    },
    testModeEnable: Boolean(parsed.testMode?.enable),
    testModeUsers: Array.isArray(parsed.testMode?.users)
      ? parsed.testMode.users.map((id) => Number(id)).filter((id) => Number.isInteger(id))
      : [],
    blackListUsers: Array.isArray(parsed.blackList)
      ? parsed.blackList.map((id) => Number(id)).filter((id) => Number.isInteger(id))
      : []
  };
}

module.exports = {
  loadConfig
};
