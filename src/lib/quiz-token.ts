// Signed "game ticket" issued when a quiz starts.
// It records which questions the player got and when they started, so the server
// can score exactly that set and measure the time taken. It can't be faked
// because it is signed with JWT_SECRET.
import { SignJWT, jwtVerify } from "jose";

export interface GameTicket {
  userId: string;
  categoryId: string;
  questionIds: string[];
  timeLimitSeconds: number;
  startedAt: number; // ms since epoch
}

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set. Add it to .env.local");
  return new TextEncoder().encode(secret);
}

export async function signGameTicket(ticket: Omit<GameTicket, "startedAt">) {
  return new SignJWT({
    kind: "quiz-game",
    cat: ticket.categoryId,
    q: ticket.questionIds,
    limit: ticket.timeLimitSeconds,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(ticket.userId)
    .setIssuedAt()
    .setExpirationTime("1d") // a game left open longer than a day can't be submitted
    .sign(getSecret());
}

export async function verifyGameTicket(token: string): Promise<GameTicket | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (payload.kind !== "quiz-game" || !payload.sub || !payload.iat) return null;
    const questionIds = payload.q;
    if (!Array.isArray(questionIds) || !questionIds.every((id) => typeof id === "string")) return null;
    return {
      userId: payload.sub,
      categoryId: String(payload.cat),
      questionIds: questionIds as string[],
      timeLimitSeconds: Number(payload.limit),
      startedAt: payload.iat * 1000,
    };
  } catch {
    return null;
  }
}
