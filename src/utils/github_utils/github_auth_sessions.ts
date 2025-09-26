interface Session {
  creationTime: number;
  token?: string;
  userId: string;
}

const githubAuthSessions: Map<string, Session> = new Map<string, Session>();

export let authenticatedSession: Session;

export function createSession(state: string, userId: string) {
  githubAuthSessions.set(state, {
    creationTime: Date.now(),
    userId: userId,
  });
}

export function getSession(state: string) {
  return githubAuthSessions.get(state);
}

export function deleteSession(state: string) {
  githubAuthSessions.delete(state);
}

export function githubAuthSessionsCleanup() {
  const tenMinAgo = Date.now() - 10 * 60 * 1000;
  for (const [state, sessionData] of githubAuthSessions.entries()) {
    if (!sessionData.token || sessionData.creationTime <= tenMinAgo)
      githubAuthSessions.delete(state);
  }
}

export function setAuthenticatedSession(session: Session) {
  authenticatedSession = session;
}

export function getAuthenticatedSession() {
  return authenticatedSession;
}
