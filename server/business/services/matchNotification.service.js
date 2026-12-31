const { createMessage } = require('../../data-access/repositories/chat.repository');
const { emitGlobalNotification } = require('./socket.service');

function alertText(savedItem, match, matchPhase) {
  if (matchPhase === 'VISUAL') {
    return `🤖 AI VISUAL MATCH: Our Image Recognition engine detected a structural match between your photos! Click here to view the potential match: /items/${savedItem._id}`;
  }
  if (savedItem.aiIdentified && match.aiIdentified) {
    return `🤖 AI VISUAL MATCH: Our Gemini Vision AI analyzed the photos and identified highly matching objects! Click here to view the potential match: /items/${savedItem._id}`;
  }
  return `🤖 AI NLP MATCH: Our Text Analysis engine detected highly similar keyword overlap between your descriptions! Click here to view the potential match: /items/${savedItem._id}`;
}

async function notifyMatch(savedItem, match, phase) {
  const msg = await createMessage({
    itemId: match._id,
    senderId: savedItem.createdBy,
    receiverId: match.createdBy,
    text: alertText(savedItem, match, phase)
  });

  emitGlobalNotification(match.createdBy, msg);
  emitGlobalNotification(savedItem.createdBy, msg);
}

module.exports = { notifyMatch };
