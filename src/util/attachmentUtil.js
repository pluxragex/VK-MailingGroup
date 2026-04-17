const { AttachmentType } = require("../model/media/attachmentType");

async function parseAttachments(vk, attachmentsConfig) {
  const attachments = [];

  for (const [key, value] of Object.entries(attachmentsConfig || {})) {
    if (key === AttachmentType.PHOTO) {
      const photoAttachments = await photo(vk, value || []);
      attachments.push(...photoAttachments);
    }
    if (key === AttachmentType.WALL) {
      attachments.push(wall(value || []));
    }
  }

  return attachments.slice(0, 10).join('", "');
}

async function photo(vk, photoNames) {
  const responses = [];
  if (!Array.isArray(photoNames) || photoNames.length === 0) {
    return responses;
  }

  const uploadServer = await vk.call("photos.getMessagesUploadServer");
  const uploadUrl = uploadServer?.response?.upload_url;

  for (const photoName of photoNames) {
    if (!photoName) {
      continue;
    }

    console.info(`[PHOTO] Uploading attachment ${photoName}...`);
    const uploaded = await vk.uploadPhoto(uploadUrl, photoName);

    const saved = await vk.call("photos.saveMessagesPhoto", {
      hash: uploaded.hash,
      photo: uploaded.photo,
      server: uploaded.server
    });

    const items = Array.isArray(saved?.response) ? saved.response : [];
    for (const item of items) {
      responses.push(`photo${item.owner_id}_${item.id}`);
    }
  }

  return responses;
}

function wall(walls) {
  const wallAttachment = Array.isArray(walls) ? String(walls[0] || "") : "";
  if (wallAttachment) {
    console.info(`[WALL] Uploading attachment ${wallAttachment}...`);
  }
  return wallAttachment;
}

module.exports = {
  parseAttachments
};
