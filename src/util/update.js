const axios = require("axios");
const { compareVersions } = require("compare-versions");
const { parseUpdateResponse } = require("../model/basic/updateResponse");

const RELEASES_URL = "https://api.github.com/repos/pluxragex/VK-MailingGroup/releases";

function normalizeVersion(version) {
  return String(version || "").trim().replace(/^v/i, "");
}

function isNewVersion(currentVersion, releaseVersion) {
  const current = normalizeVersion(currentVersion);
  const latest = normalizeVersion(releaseVersion);

  try {
    return compareVersions(current, latest) < 0;
  } catch {
    return current !== latest;
  }
}

async function checkForUpdates(currentVersion) {
  console.info("Checking updates...");

  try {
    const response = await axios.get(RELEASES_URL, {
      timeout: 30_000,
      headers: {
        Accept: "application/vnd.github+json"
      }
    });

    const release = parseUpdateResponse(response.data);
    if (!release.tagName) {
      console.warn("Cannot detect latest release.");
      return;
    }

    if (isNewVersion(currentVersion, release.tagName)) {
      console.info(
        [
          "---------------------------------------------------",
          "Update is available!",
          `Current version: ${currentVersion}`,
          `Latest version: ${release.tagName}`,
          `Download: https://github.com/pluxragex/VK-MailingGroup/releases/${release.tagName}`,
          `Release notes:\n${release.body}`,
          "---------------------------------------------------"
        ].join("\n")
      );
    } else {
      console.info("No updates found.");
    }
  } catch (error) {
    console.error(`Cannot check updates: ${error.message}`);
  }
}

module.exports = {
  checkForUpdates
};
