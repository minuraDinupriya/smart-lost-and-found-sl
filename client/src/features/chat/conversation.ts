type Participant = string | { _id: string; username?: string };

export interface Message {
  _id: string;
  senderId: Participant;
  receiverId: Participant;
  text: string;
  createdAt: string;
}

export interface ProofField {
  _id: string;
  proofType: string;
  customLabel?: string;
}

export interface ChatItem {
  createdBy: Participant;
  ownershipProofs?: ProofField[];
  verificationHistory?: { overallStatus: string; scorePercentage: number }[];
}

// History can include populated accounts, while live messages carry IDs.
export function participantId(person: Participant) {
  return typeof person === 'string' ? person : person?._id;
}

function username(person: Participant) {
  return typeof person === 'string' ? undefined : person?.username;
}

export function conversationName(item: ChatItem, messages: Message[], userId: string) {
  const fallback = username(item.createdBy) || 'User';
  const message = messages.find(({ senderId, receiverId }) =>
    participantId(senderId) === userId || participantId(receiverId) === userId
  );
  if (!message) return fallback;
  const other = participantId(message.senderId) === userId ? message.receiverId : message.senderId;
  return username(other) || fallback;
}
