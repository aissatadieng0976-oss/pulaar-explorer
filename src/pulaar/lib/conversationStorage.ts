// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import type { Conversation, ChatMessage, PulaarVariantId } from '../types/pulaar';

export const STORAGE_KEY_CONVS = 'pulaar_gpt_conversations_v1';

export const CONVERSATION_STORAGE_LIMITS = {
  /** Maximum number of conversations kept in localStorage */
  MAX_CONVERSATIONS: 40,
  /** Maximum messages kept within any single conversation */
  MAX_MESSAGES_PER_CONVERSATION: 120,
  /** Maximum total messages across all stored conversations */
  MAX_TOTAL_MESSAGES: 600,
  /** Maximum serialized byte budget (~2 MB) to stay safely under browser 5 MB quota */
  MAX_STORAGE_BYTES: 2 * 1024 * 1024,
  /** Minimum recent messages preserved in the active conversation during emergency quota recovery */
  MIN_ACTIVE_MESSAGES_ON_QUOTA: 10,
} as const;

export interface ConversationCleanupResult {
  conversations: Conversation[];
  didPrune: boolean;
  removedConversations: number;
  removedMessages: number;
  bytesUsed: number;
  saved: boolean;
}

function getConversationTimestamp(conv: Conversation): number {
  const updated = Date.parse(conv.updatedAt || '');
  if (!Number.isNaN(updated)) return updated;
  const created = Date.parse(conv.createdAt || '');
  return Number.isNaN(created) ? 0 : created;
}

function countTotalMessages(convs: Conversation[]): number {
  let total = 0;
  for (const conv of convs) {
    total += Array.isArray(conv.messages) ? conv.messages.length : 0;
  }
  return total;
}

function measureSerializedBytes(serialized: string): number {
  // localStorage in major browsers accounts for UTF-16 code units (2 bytes/char) or UTF-8 bytes.
  // Using 2 bytes per JS string unit gives a conservative upper bound across Safari/Chrome/Firefox.
  return serialized.length * 2;
}

function isQuotaExceededError(err: unknown): boolean {
  if (!(err instanceof DOMException)) return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014
  );
}

/**
 * Picks the best candidate index to evict next, never selecting the active conversation.
 * Prefers evicting oldest empty non-active conversations first, then oldest non-active threads.
 */
function findOldestEvictableConversationIndex(
  convs: Conversation[],
  activeConversationId?: string
): number {
  let bestIdx = -1;
  let bestIsEmpty = false;
  let bestTime = Number.POSITIVE_INFINITY;

  for (let i = 0; i < convs.length; i++) {
    const conv = convs[i];
    if (conv.id === activeConversationId) continue;
    const isEmpty = !conv.messages || conv.messages.length === 0;
    const ts = getConversationTimestamp(conv);

    if (bestIdx === -1) {
      bestIdx = i;
      bestIsEmpty = isEmpty;
      bestTime = ts;
      continue;
    }

    // Evict empty inactive conversations before non-empty ones; break ties by oldest timestamp
    if (isEmpty && !bestIsEmpty) {
      bestIdx = i;
      bestIsEmpty = true;
      bestTime = ts;
    } else if (isEmpty === bestIsEmpty && ts < bestTime) {
      bestIdx = i;
      bestTime = ts;
    }
  }

  return bestIdx;
}

/**
 * Prunes conversations & messages to respect defined thresholds and byte budget
 * while always preserving the active conversation and the newest messages.
 */
export function pruneConversationsForStorage(
  inputConversations: Conversation[],
  activeConversationId?: string,
  limits = CONVERSATION_STORAGE_LIMITS
): {
  conversations: Conversation[];
  didPrune: boolean;
  removedConversations: number;
  removedMessages: number;
  serialized: string;
  bytesUsed: number;
} {
  if (inputConversations.length === 0) {
    return {
      conversations: [],
      didPrune: false,
      removedConversations: 0,
      removedMessages: 0,
      serialized: '[]',
      bytesUsed: 4,
    };
  }

  const protectedId = activeConversationId || inputConversations[0]?.id;
  let removedConversations = 0;
  let removedMessages = 0;

  // Stage 1: Cap messages per individual conversation (keeping most recent messages)
  const working: Conversation[] = inputConversations.map((conv) => {
    const msgs = Array.isArray(conv.messages) ? conv.messages : [];
    if (msgs.length > limits.MAX_MESSAGES_PER_CONVERSATION) {
      const overflow = msgs.length - limits.MAX_MESSAGES_PER_CONVERSATION;
      removedMessages += overflow;
      return {
        ...conv,
        messages: msgs.slice(-limits.MAX_MESSAGES_PER_CONVERSATION),
      };
    }
    return conv;
  });

  // Stage 2: Enforce max number of conversations (evict oldest non-active first)
  while (working.length > limits.MAX_CONVERSATIONS) {
    const idxToRemove = findOldestEvictableConversationIndex(working, protectedId);
    if (idxToRemove === -1) break;
    removedMessages += working[idxToRemove].messages.length;
    working.splice(idxToRemove, 1);
    removedConversations += 1;
  }

  // Stage 3: Enforce global max total messages across all conversations
  while (countTotalMessages(working) > limits.MAX_TOTAL_MESSAGES) {
    const idxToRemove = findOldestEvictableConversationIndex(working, protectedId);
    if (idxToRemove !== -1) {
      removedMessages += working[idxToRemove].messages.length;
      working.splice(idxToRemove, 1);
      removedConversations += 1;
    } else if (working.length === 1 && working[0].messages.length > limits.MAX_TOTAL_MESSAGES) {
      const overflow = working[0].messages.length - limits.MAX_TOTAL_MESSAGES;
      working[0] = {
        ...working[0],
        messages: working[0].messages.slice(-limits.MAX_TOTAL_MESSAGES),
      };
      removedMessages += overflow;
      break;
    } else {
      break;
    }
  }

  // Stage 4: Enforce serialized byte budget to prevent QuotaExceededError proactively
  let serialized = JSON.stringify(working);
  let bytesUsed = measureSerializedBytes(serialized);

  while (bytesUsed > limits.MAX_STORAGE_BYTES) {
    const idxToRemove = findOldestEvictableConversationIndex(working, protectedId);
    if (idxToRemove !== -1) {
      removedMessages += working[idxToRemove].messages.length;
      working.splice(idxToRemove, 1);
      removedConversations += 1;
    } else if (
      working.length === 1 &&
      working[0].messages.length > limits.MIN_ACTIVE_MESSAGES_ON_QUOTA
    ) {
      const currentLen = working[0].messages.length;
      const nextLen = Math.max(
        limits.MIN_ACTIVE_MESSAGES_ON_QUOTA,
        Math.floor(currentLen * 0.75)
      );
      if (nextLen >= currentLen) break;
      removedMessages += currentLen - nextLen;
      working[0] = {
        ...working[0],
        messages: working[0].messages.slice(-nextLen),
      };
    } else {
      break;
    }
    serialized = JSON.stringify(working);
    bytesUsed = measureSerializedBytes(serialized);
  }

  const didPrune = removedConversations > 0 || removedMessages > 0;
  return {
    conversations: didPrune ? working : inputConversations,
    didPrune,
    removedConversations,
    removedMessages,
    serialized,
    bytesUsed,
  };
}

/**
 * Safely persists conversations to localStorage with proactive threshold cleanup
 * AND reactive progressive shrink recovery if the browser still reports QuotaExceededError.
 */
export function saveConversationsSafely(
  conversations: Conversation[],
  activeConversationId?: string
): ConversationCleanupResult {
  const initial = pruneConversationsForStorage(conversations, activeConversationId);
  let currentList = initial.conversations;
  let removedConversations = initial.removedConversations;
  let removedMessages = initial.removedMessages;
  let serialized = initial.serialized;
  let bytesUsed = initial.bytesUsed;

  const protectedId = activeConversationId || currentList[0]?.id;

  // Attempt write; if browser quota is tighter than our budget, shrink progressively and retry
  for (let attempt = 0; attempt < 12; attempt++) {
    try {
      localStorage.setItem(STORAGE_KEY_CONVS, serialized);
      return {
        conversations: currentList,
        didPrune: removedConversations > 0 || removedMessages > 0,
        removedConversations,
        removedMessages,
        bytesUsed,
        saved: true,
      };
    } catch (err) {
      if (!isQuotaExceededError(err)) {
        // Storage disabled (private mode / security policy) — fail gracefully
        return {
          conversations: currentList,
          didPrune: removedConversations > 0 || removedMessages > 0,
          removedConversations,
          removedMessages,
          bytesUsed,
          saved: false,
        };
      }

      // Make a mutable copy before emergency shrinking
      if (currentList === conversations) {
        currentList = [...currentList];
      }

      const idxToRemove = findOldestEvictableConversationIndex(currentList, protectedId);
      if (idxToRemove !== -1) {
        // Drop up to 25% of oldest inactive threads at once to converge quickly
        const dropCount = Math.max(1, Math.ceil((currentList.length - 1) * 0.25));
        for (let d = 0; d < dropCount; d++) {
          const nextIdx = findOldestEvictableConversationIndex(currentList, protectedId);
          if (nextIdx === -1) break;
          removedMessages += currentList[nextIdx].messages.length;
          currentList.splice(nextIdx, 1);
          removedConversations += 1;
        }
      } else if (currentList.length === 1 && currentList[0].messages.length > 4) {
        const currentLen = currentList[0].messages.length;
        const nextLen = Math.max(4, Math.floor(currentLen * 0.5));
        if (nextLen >= currentLen) break;
        removedMessages += currentLen - nextLen;
        currentList[0] = {
          ...currentList[0],
          messages: currentList[0].messages.slice(-nextLen),
        };
      } else {
        break;
      }

      serialized = JSON.stringify(currentList);
      bytesUsed = measureSerializedBytes(serialized);
    }
  }

  return {
    conversations: currentList,
    didPrune: removedConversations > 0 || removedMessages > 0,
    removedConversations,
    removedMessages,
    bytesUsed,
    saved: false,
  };
}

function isValidMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<ChatMessage>;
  return (
    typeof candidate.id === 'string' &&
    (candidate.role === 'user' || candidate.role === 'assistant') &&
    typeof candidate.content === 'string'
  );
}

function isValidConversation(value: unknown): value is Conversation {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<Conversation>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    Array.isArray(candidate.messages)
  );
}

/**
 * Loads, validates, and automatically cleans oversized legacy conversation histories from localStorage.
 */
export function loadConversationsSafely(
  createFallback: (variantId?: PulaarVariantId) => Conversation
): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONVS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const valid: Conversation[] = parsed
          .filter(isValidConversation)
          .map((conv) => ({
            ...conv,
            messages: conv.messages.filter(isValidMessage).map((m) =>
              m.streaming ? { ...m, streaming: false } : m
            ),
          }));

        if (valid.length > 0) {
          const cleaned = pruneConversationsForStorage(valid, valid[0].id);
          if (cleaned.didPrune) {
            try {
              localStorage.setItem(STORAGE_KEY_CONVS, cleaned.serialized);
            } catch {
              // Handled on subsequent saves
            }
          }
          return cleaned.conversations;
        }
      }
    }
  } catch {
    // Ignore corrupted localStorage and recover cleanly
  }
  return [createFallback('fuuta_tooro')];
}
