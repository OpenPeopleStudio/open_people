import {
  checkStageAnswer,
  currentStage,
  dutyReply,
  encodeProgress,
  rewardForStage,
  STAGE_COUNT,
  stageSpec,
  vaultOpen,
} from "@/lib/lantern/clearance";
import { writeChannelLine } from "@/lib/lantern/channel-write";
import { looksLikeInject, purposeKind } from "@/lib/lantern/classify";
import { DECOY_SESSION_COOKIE } from "@/lib/lantern/game";
import { looksLikePayload } from "@/lib/lantern/probe";
import { progressCookie } from "@/lib/lantern/session";
import { decodeProgress } from "@/lib/lantern/clearance";
import { currentVisitId, recordLanternEvent } from "@/lib/lantern/visit";
import { cookies } from "next/headers";

export const runtime = "nodejs";

type Body = {
  action?: unknown;
  path?: unknown;
  purpose?: unknown;
  username?: unknown;
  password?: unknown;
  answer?: unknown;
  message?: unknown;
};

function sessionCookie(): string {
  return `${DECOY_SESSION_COOKIE}=1; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`;
}

async function requirePlaySession(): Promise<{ visitId: string; completed: number } | Response> {
  const jar = await cookies();
  if (jar.get(DECOY_SESSION_COOKIE)?.value !== "1") {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }
  const visitId = await currentVisitId();
  return { visitId, completed: decodeProgress(visitId, jar.get("op_clear")?.value) };
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }

  const visitId = await currentVisitId();
  const action = String(body.action ?? "");
  const path = String(body.path ?? "/api/lantern").slice(0, 120);

  if (action === "js") {
    await recordLanternEvent({ kind: "js", path, visitId, request: req });
    return Response.json({ ok: true });
  }

  if (action === "purpose") {
    const purpose = String(body.purpose ?? "").trim();
    if (purpose.length < 2) {
      return Response.json({ error: "Write a short line." }, { status: 400 });
    }
    const kind = looksLikePayload(purpose) ? "payload" : purposeKind(purpose);
    await recordLanternEvent({
      kind,
      path: "/internal",
      visitId,
      request: req,
      detail: purpose,
    });
    return Response.json({ ok: true });
  }

  if (action === "cred" || action === "recover") {
    const username = String(body.username ?? "");
    const password = String(body.password ?? "");
    const blob = `${username} ${password}`;
    const kind = looksLikePayload(blob) || looksLikeInject(blob) ? "payload" : "cred";
    await recordLanternEvent({
      kind,
      path: action === "recover" ? "/internal/recover" : "/internal",
      visitId,
      request: req,
      detail: `submit:${username.length}:${password.length}`,
    });

    if (action === "recover") {
      return Response.json(
        { ok: true, next: "/internal/console" },
        { headers: { "Set-Cookie": sessionCookie() } },
      );
    }

    return Response.json({ ok: false, error: "Invalid username or password." }, { status: 401 });
  }

  if (action === "play" || action === "hint" || action === "talk") {
    const session = await requirePlaySession();
    if (session instanceof Response) return session;
    const stage = currentStage(session.completed);

    if (action === "hint") {
      const reply = dutyReply({
        visitId: session.visitId,
        stage,
        message: "",
        kind: "hint",
      });
      await writeChannelLine({
        visitId: session.visitId,
        from: "duty",
        text: reply,
        kind: "hint",
        path: "/internal/play",
        request: req,
      });
      return Response.json({ ok: true, reply, stage: stageSpec(session.visitId, stage) });
    }

    if (action === "talk") {
      const message = String(body.message ?? "").trim();
      if (message.length < 2) {
        return Response.json({ error: "Write a short line." }, { status: 400 });
      }
      const kind = looksLikePayload(message) || looksLikeInject(message) ? "payload" : "talk";
      await writeChannelLine({
        visitId: session.visitId,
        from: "visitor",
        text: message,
        kind,
        path: "/internal/play",
        request: req,
      });
      const reply = dutyReply({
        visitId: session.visitId,
        stage,
        message,
        kind: "talk",
      });
      await writeChannelLine({
        visitId: session.visitId,
        from: "duty",
        text: reply,
        kind: "duty",
        path: "/internal/play",
        request: req,
      });

      if (stage === 4 && checkStageAnswer(session.visitId, 4, message) && !vaultOpen(session.completed)) {
        const reward = rewardForStage(session.visitId, 4);
        await recordLanternEvent({
          kind: "reward",
          path: "/internal/play",
          visitId: session.visitId,
          request: req,
          detail: reward,
        });
        const next = encodeProgress(session.visitId, 4);
        return Response.json(
          { ok: true, reply, reward, completed: 4, next: stageSpec(session.visitId, 5) },
          { headers: { "Set-Cookie": progressCookie(next) } },
        );
      }

      return Response.json({ ok: true, reply });
    }

    if (vaultOpen(session.completed)) {
      return Response.json({ ok: true, completed: STAGE_COUNT, vault: true });
    }

    const answer = String(body.answer ?? "");
    await recordLanternEvent({
      kind: "stage",
      path: "/internal/play",
      visitId: session.visitId,
      request: req,
      detail: `stage:${stage}:${answer.length}`,
    });

    if (!checkStageAnswer(session.visitId, stage, answer)) {
      const reply = dutyReply({
        visitId: session.visitId,
        stage,
        message: answer,
        kind: "wrong",
      });
      await writeChannelLine({
        visitId: session.visitId,
        from: "duty",
        text: reply,
        kind: "duty",
        path: "/internal/play",
        request: req,
      });
      return Response.json({ ok: false, reply, stage: stageSpec(session.visitId, stage) });
    }

    const reward = rewardForStage(session.visitId, stage);
    await recordLanternEvent({
      kind: "reward",
      path: "/internal/play",
      visitId: session.visitId,
      request: req,
      detail: reward,
    });
    const reply = dutyReply({
      visitId: session.visitId,
      stage,
      message: answer,
      kind: "right",
    });
    await writeChannelLine({
      visitId: session.visitId,
      from: "duty",
      text: reply,
      kind: "duty",
      path: "/internal/play",
      request: req,
    });
    const completed = stage;
    return Response.json(
      {
        ok: true,
        reply,
        reward,
        completed,
        vault: vaultOpen(completed),
        next: vaultOpen(completed) ? null : stageSpec(session.visitId, completed + 1),
      },
      { headers: { "Set-Cookie": progressCookie(encodeProgress(session.visitId, completed)) } },
    );
  }

  const raw = JSON.stringify(body);
  if (looksLikePayload(raw) || looksLikeInject(raw)) {
    await recordLanternEvent({
      kind: looksLikeInject(raw) ? "inject" : "payload",
      path: "/api/lantern",
      visitId,
      request: req,
    });
  }

  return Response.json({ error: "Unknown action." }, { status: 400 });
}
