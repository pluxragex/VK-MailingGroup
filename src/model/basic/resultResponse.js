function buildResultResponse(responses) {
  const normalized = Array.isArray(responses) ? responses : [];
  const errors = normalized
    .filter((entry) => entry && typeof entry === "object" && entry.error)
    .map((entry) => entry.error);

  const grouped = new Map();
  for (const error of errors) {
    const code = Number(error.code);
    const description = String(error.description || "");
    const key = `${code}|${description}`;
    const count = grouped.get(key)?.countErrors || 0;
    grouped.set(key, {
      code,
      description,
      countErrors: count + 1
    });
  }

  return {
    countSuccessful: normalized.length - errors.length,
    errors: [...grouped.values()]
  };
}

module.exports = {
  buildResultResponse
};
