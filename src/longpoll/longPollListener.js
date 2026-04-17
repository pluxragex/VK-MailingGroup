const { createVkApi } = require("../util/vkApi");

function create(token) {
  return createVkApi(token);
}

module.exports = {
  create
};
