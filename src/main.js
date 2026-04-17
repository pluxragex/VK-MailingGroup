const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");
const readline = require("node:readline/promises");
const { stdin, stdout } = require("node:process");
const { loadConfig } = require("./data/config");
const { create } = require("./longpoll/longPollListener");
const { checkForUpdates } = require("./util/update");
const { Mailing } = require("./vk/mailing");

function getCurrentVersion() {
  const versionPath = path.resolve(__dirname, "../resources/version.properties");
  const content = fs.readFileSync(versionPath, "utf8");
  const [, rawVersion = "1.4.1"] = content.split("=");
  return rawVersion.trim();
}

function showMenu(currentVersion) {
  console.info(
    [
      "------------------------------------------------------------",
      `MailingGroup v${currentVersion}`,
      "Source code: github.com/pluxragex/VK-MailingGroup.git",
      `Running on ${process.platform} ${process.arch}`,
      `Node.js version: ${process.version}`,
      "------------------------------------------------------------"
    ].join("\n")
  );
}

function pingVkApi() {
  const socket = new net.Socket();
  const started = Date.now();

  socket.connect(80, "api.vk.com", () => {
    console.debug(`Ping to api.vk.com = ${Date.now() - started}ms`);
    socket.destroy();
  });

  socket.on("error", () => {
    socket.destroy();
  });
}

async function waitForStart() {
  const rl = readline.createInterface({ input: stdin, output: stdout });
  console.info("Press [ENTER] to start mailing.\nType [stop] to stop script.");
  const line = (await rl.question("")).toLowerCase();
  rl.close();
  return line;
}

async function main() {
  const currentVersion = getCurrentVersion();
  showMenu(currentVersion);
  pingVkApi();
  await checkForUpdates(currentVersion);

  const configPath = path.resolve(process.cwd(), "config.yml");
  const config = loadConfig(configPath);
  if (!config) {
    return;
  }

  console.info(
    [
      "Check config values:",
      `Test mode: ${config.testModeEnable ? "Yes" : "No"}`,
      `Users in test mode: ${config.testModeEnable ? config.testModeUsers.length : 0}`,
      `Attachments count: ${Object.values(config.attachments).reduce((acc, list) => acc + list.length, 0)}`,
      `Message text:\n${config.message.replace(/<br>/g, "\n")}`
    ].join("\n")
  );

  const line = await waitForStart();
  if (line.includes("stop")) {
    console.info("Script stopped. Terminate process manually when needed.");
    await new Promise(() => {});
  }

  console.info("Start mailing...");
  const vk = create(config.token);
  const mailing = new Mailing(vk, config);
  await mailing.run();
}

main().catch((error) => {
  console.error(`Fatal error: ${error.stack || error.message}`);
  process.exitCode = 1;
});
