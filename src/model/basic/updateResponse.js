function parseUpdateResponse(payload) {
  const first = Array.isArray(payload) ? payload[0] : null;
  return {
    tagName: String(first?.tag_name || ""),
    body: String(first?.body || "")
  };
}

module.exports = {
  parseUpdateResponse
};
