const sessionStore = new Map();

export const getSessionsForUser = (userId) => {
  if (!sessionStore.has(userId)) {
    sessionStore.set(userId, []);
  }
  return sessionStore.get(userId);
};
