const fs = require("node:fs");
const path = require("node:path");
const axios = require("axios");
const FormData = require("form-data");

const VK_API_URL = "https://api.vk.com/method";
const VK_API_VERSION = "5.199";

function createVkApi(token) {
  const client = axios.create({
    timeout: 60_000
  });

  async function call(method, params = {}) {
    const url = `${VK_API_URL}/${method}`;
    const payload = {
      ...params,
      access_token: token,
      v: VK_API_VERSION
    };

    const response = await client.get(url, { params: payload });
    return response.data;
  }

  async function uploadPhoto(uploadUrl, fileName) {
    const absolutePath = path.resolve(fileName);
    const form = new FormData();
    form.append("photo", fs.createReadStream(absolutePath), path.basename(fileName));

    const response = await axios.post(uploadUrl, form, {
      headers: form.getHeaders(),
      timeout: 120_000
    });
    return response.data;
  }

  return { call, uploadPhoto };
}

module.exports = {
  createVkApi
};
