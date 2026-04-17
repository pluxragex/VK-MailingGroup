const { parseAttachments } = require("../util/attachmentUtil");
const { buildResultResponse } = require("../model/basic/resultResponse");

const COUNT = 200;
const COUNT_FOR_SEND = 100;

function chunk(items, size) {
  const result = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
}

function escapeVkString(value) {
  return String(value || "")
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"');
}

class Mailing {
  constructor(vk, config) {
    this.vk = vk;
    this.config = config;
    this.usersItem = [];
    this.responses = [];
    this.timeoutHandle = null;
  }

  async run() {
    const attachments = await parseAttachments(this.vk, this.config.attachments);
    this.usersItem = this.config.testModeEnable
      ? this.config.testModeUsers
      : await this.getAvailableItems();

    console.info(`Users available for message send: ${this.usersItem.length}`);
    const usersList = chunk(this.usersItem, COUNT_FOR_SEND);
    console.info(`Count of requests that will be sent: ${usersList.length}`);
    console.debug(`Message attachments: ${attachments}`);

    let numberQuery = usersList.length - 1;
    const timeoutPromise = new Promise((resolve) => {
      this.timeoutHandle = setTimeout(() => {
        console.error("Unknown error timeout. Script interrupted automatically.");
        resolve();
      }, 3_600_000);
    });

    const sendPromises = usersList.map((users) =>
      this.send(users, attachments).then((responseArray) => {
        this.responses.push(...responseArray);
        console.info(`Requests left: ${numberQuery--}`);
      })
    );

    console.info(`All ${usersList.length} requests have started...`);
    await Promise.race([Promise.all(sendPromises), timeoutPromise]);

    if (this.timeoutHandle) {
      clearTimeout(this.timeoutHandle);
    }

    this.finish();
  }

  async getAvailableItems() {
    const first = await this.vk.call("messages.getConversations", {
      count: COUNT,
      extended: 1
    });

    const firstResponse = first.response || {};
    const items = Array.isArray(firstResponse.items) ? [...firstResponse.items] : [];
    const profiles = Array.isArray(firstResponse.profiles) ? [...firstResponse.profiles] : [];
    const totalCount = Number(firstResponse.count || items.length);

    for (let i = 1; items.length < totalCount; i += 1) {
      if (i % 3 === 0) {
        console.info(`Getting dialogs, left: ${totalCount - items.length}...`);
      }

      const chunkResponse = await this.vk.call("messages.getConversations", {
        count: COUNT,
        offset: i * COUNT,
        extended: 1
      });

      const body = chunkResponse.response || {};
      if (Array.isArray(body.items)) {
        items.push(...body.items);
      }
      if (Array.isArray(body.profiles)) {
        profiles.push(...body.profiles);
      }
    }

    console.info(`Dialogs found: ${items.length}`);
    const deletedUsers = new Set(
      profiles.filter((user) => user?.deactivated === "deleted").map((user) => Number(user.id))
    );

    const users = items
      .filter((item) => {
        const peer = item?.conversation?.peer;
        const canWrite = item?.conversation?.can_write;
        return (
          peer?.type === "user" &&
          !deletedUsers.has(Number(peer.id)) &&
          Boolean(canWrite?.allowed)
        );
      })
      .map((item) => Number(item.conversation.peer.id));

    const blackList = new Set(this.config.blackListUsers);
    return users.filter((id) => !blackList.has(id));
  }

  async send(users, attachments) {
    const payloadAttachments = attachments
      .split('", "')
      .map((item) => `"${escapeVkString(item)}"`)
      .join(",");

    const code = `return API.messages.send({"random_id":0,"user_ids":[${users.join(",")}],"attachment":[${payloadAttachments}],"message":"${escapeVkString(this.config.message)}","dont_parse_links":1,"disable_mentions":1});`;
    const response = await this.vk.call("execute", { code });

    if (response.error) {
      console.error(`Cannot execute request: ${JSON.stringify(response.error)}`);
      return [];
    }

    return Array.isArray(response.response) ? response.response : [];
  }

  finish() {
    const result = buildResultResponse(this.responses);
    console.info("------------------------------------------------------------------------------");
    console.info(`Successfully sent: ${result.countSuccessful} from ${this.usersItem.length}`);
    for (const error of result.errors) {
      console.warn(
        `Error #${error.code}: ${error.countErrors} not sent   |   ${error.description}`
      );
    }
  }
}

module.exports = {
  Mailing
};
