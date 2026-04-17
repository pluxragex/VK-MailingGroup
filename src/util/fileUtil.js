const fs = require("node:fs");
const path = require("node:path");

function saveResource(fileName, targetPath) {
  const sourcePath = path.resolve(__dirname, "../../resources", fileName);
  const content = fs.readFileSync(sourcePath);
  fs.writeFileSync(targetPath, content);
}

module.exports = {
  saveResource
};
