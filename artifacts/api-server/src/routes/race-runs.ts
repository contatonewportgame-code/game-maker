import { Router, type IRouter, type Request, type Response } from "express";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { and, asc, count, eq, inArray, lt, or } from "drizzle-orm";
import { db, raceRunsTable } from "@workspace/db";
import {
  CreateRaceRunBody,
  CreateRaceRunResponse,
  GetLeaderboardQueryParams,
  GetLeaderboardResponse,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

function raceConfigFilter(input: {
  rounds: number;
  droneEnabled: boolean;
  checkpointsEnabled: boolean;
}) {
  return and(
    eq(raceRunsTable.rounds, input.rounds),
    eq(raceRunsTable.droneEnabled, input.droneEnabled),
    eq(raceRunsTable.checkpointsEnabled, input.checkpointsEnabled),
  );
}

/**
 * POST /api/race-runs — registra o tempo total de uma série de corrida
 * vencida no ranking assíncrono.
 *
 * Validação (além do schema gerado da spec): o apelido é aparado e não
 * pode ficar vazio, e timeMs precisa ser inteiro — a spec usa `number`
 * porque o codegen Orval/Zod do projeto só aceita zod v3, que não tem
 * `zod.int()`. O tempo vem do cliente, então isto é só uma sanidade
 * básica, não uma prova contra trapaça.
 */
/**
 * Token de corrida: o servidor anota a hora em que a corrida começa
 * (POST /race-runs/start) e assina essa anotação. No envio do tempo,
 * ele confere a assinatura e o relógio dele: o tempo declarado não
 * pode ser maior que o tempo real decorrido desde a largada — não dá
 * para forjar um tempo sem esperar ele passar de verdade.
 * A chave da assinatura é o hash da senha do editor (só no servidor).
 */
type RunTokenPayload = {
  iat: number;
  rounds: number;
  droneEnabled: boolean;
  checkpointsEnabled: boolean;
  nonce: string;
  // Nível 2: splits conferidos ao vivo. nextSplit é o próximo ponto
  // esperado, lastAt quando o anterior foi confirmado pelo servidor,
  // roundsDone quantas rodadas completaram todos os splits.
  nextSplit?: number;
  lastAt?: number;
  roundsDone?: number;
};

// Pontos de conferência ao longo da fase (px). O servidor só aceita
// o próximo da lista, na ordem, e exige um tempo mínimo fisicamente
// plausível entre um e outro (650 px/s é bem acima da velocidade
// máxima do Horácio — tolerância generosa para nunca barrar tempo real).
const SPLIT_POINTS = [5000, 10000, 15000, 20000, 25000, 30000, 34000];
const MAX_PLAUSIBLE_PX_PER_SEC = 650;

function signRunToken(payload: RunTokenPayload, key: string): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", key).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verifyRunToken(token: unknown, key: string): RunTokenPayload | null {
  if (typeof token !== "string") return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", key).update(body).digest("base64url");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as RunTokenPayload;
  } catch {
    return null;
  }
}

router.post("/race-runs/start", (req: Request, res: Response) => {
  const key = process.env.EDITOR_PASSWORD_HASH;
  const body = req.body as Record<string, unknown> | null;
  if (!key || !body || typeof body !== "object") {
    res.json({ token: null });
    return;
  }
  const rounds = body.rounds === 2 || body.rounds === 3 ? body.rounds : 1;
  const token = signRunToken(
    {
      iat: Date.now(),
      rounds,
      droneEnabled: body.droneEnabled !== false,
      checkpointsEnabled: body.checkpointsEnabled !== false,
      nonce: randomUUID(),
      nextSplit: 0,
      lastAt: Date.now(),
      roundsDone: 0,
    },
    key,
  );
  res.json({ token });
});

router.post("/race-runs/checkpoint", (req: Request, res: Response) => {
  const key = process.env.EDITOR_PASSWORD_HASH;
  const body = req.body as Record<string, unknown> | null;
  if (!key || !body || typeof body !== "object") {
    res.status(400).json({ error: "invalid_body" });
    return;
  }
  const payload = verifyRunToken(body.runToken, key);
  if (!payload) {
    res.status(400).json({ error: "invalid_run_token" });
    return;
  }
  const splitIndex = typeof body.splitIndex === "number" ? body.splitIndex : -1;
  const nextSplit = payload.nextSplit ?? 0;
  if (splitIndex !== nextSplit || splitIndex >= SPLIT_POINTS.length) {
    res.status(400).json({ error: "unexpected_split" });
    return;
  }
  const now = Date.now();
  const prevX = splitIndex === 0 ? 0 : SPLIT_POINTS[splitIndex - 1];
  const minMs = ((SPLIT_POINTS[splitIndex] - prevX) / MAX_PLAUSIBLE_PX_PER_SEC) * 1000;
  if (now - (payload.lastAt ?? payload.iat) < minMs) {
    res.status(400).json({ error: "split_too_fast" });
    return;
  }
  const completedRound = splitIndex === SPLIT_POINTS.length - 1;
  const token = signRunToken(
    {
      ...payload,
      nextSplit: completedRound ? 0 : splitIndex + 1,
      lastAt: now,
      roundsDone: (payload.roundsDone ?? 0) + (completedRound ? 1 : 0),
    },
    key,
  );
  res.json({ token });
});

router.post("/race-runs", async (req: Request, res: Response) => {
  try {
    const parsed = CreateRaceRunBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "invalid_body" });
      return;
    }
    const body = parsed.data;
    const nickname = body.nickname.trim();
    if (nickname.length === 0 || nickname.length > 20) {
      res.status(400).json({ error: "invalid_nickname" });
      return;
    }
    if (!Number.isInteger(body.timeMs)) {
      res.status(400).json({ error: "invalid_time" });
      return;
    }
    // Piso de sanidade: a fase tem ~35 mil px e nem na velocidade
    // máxima o tempo por rodada fica abaixo de ~80s; 70s por rodada
    // recusa tempo forjado absurdo sem risco de barrar tempo real.
    const MIN_TIME_MS_PER_ROUND = 70_000;
    if (body.timeMs < MIN_TIME_MS_PER_ROUND * body.rounds) {
      res.status(400).json({ error: "invalid_time" });
      return;
    }
    // Relógio do servidor: se veio token de largada, ele precisa ser
    // válido, da mesma configuração, e o tempo declarado precisa caber
    // no tempo real desde a largada (3s de tolerância de rede) sem
    // ficar velho demais (envio até 15 min depois do fim).
    const tokenKey = process.env.EDITOR_PASSWORD_HASH;
    const rawToken = (req.body as Record<string, unknown>)?.runToken;
    if (tokenKey && !rawToken) {
      // Sem token de largada não entra: é ele que prova que a corrida
      // aconteceu (relógio + splits do servidor).
      res.status(400).json({ error: "missing_run_token" });
      return;
    }
    if (tokenKey && rawToken) {
      const payload = verifyRunToken(rawToken, tokenKey);
      const elapsed = payload ? Date.now() - payload.iat : -1;
      if (
        !payload ||
        payload.rounds !== body.rounds ||
        payload.droneEnabled !== body.droneEnabled ||
        payload.checkpointsEnabled !== body.checkpointsEnabled ||
        body.timeMs > elapsed + 3_000 ||
        elapsed > body.timeMs + 15 * 60_000 ||
        (payload.roundsDone ?? 0) < body.rounds
      ) {
        res.status(400).json({ error: "invalid_run_token" });
        return;
      }
    }

    const [inserted] = await db
      .insert(raceRunsTable)
      .values({
        nickname,
        timeMs: body.timeMs,
        rounds: body.rounds,
        droneEnabled: body.droneEnabled,
        checkpointsEnabled: body.checkpointsEnabled,
      })
      .returning();
    if (!inserted) {
      res.status(500).json({ error: "internal_error" });
      return;
    }

    // Posição no ranking da mesma configuração: 1 + quantos tempos
    // melhores (ou iguais e enviados antes) já existem.
    const [{ value: better }] = await db
      .select({ value: count() })
      .from(raceRunsTable)
      .where(
        and(
          raceConfigFilter(body),
          or(
            lt(raceRunsTable.timeMs, body.timeMs),
            and(
              eq(raceRunsTable.timeMs, body.timeMs),
              lt(raceRunsTable.createdAt, inserted.createdAt),
            ),
          ),
        ),
      );

    const data = CreateRaceRunResponse.parse({
      ...inserted,
      rank: better + 1,
    });
    res.status(201).json(data);
  } catch (err) {
    logger.error({ err }, "Failed to create race run");
    res.status(500).json({ error: "internal_error" });
  }
});

/**
 * GET /api/leaderboard — tempos mais rápidos de uma configuração de
 * corrida, do mais rápido ao mais lento, com desempate pelo envio mais
 * antigo. Query: rounds (1|2|3, padrão 1), droneEnabled (padrão true),
 * checkpointsEnabled (padrão false), limit (1-50, padrão 10).
 *
 * Os booleanos da query são normalizados antes do schema gerado: o
 * `zod.coerce.boolean()` gerado converte a string "false" para `true`.
 */
router.get("/leaderboard", async (req: Request, res: Response) => {
  try {
    const parsed = GetLeaderboardQueryParams.safeParse({
      rounds:
        req.query.rounds === undefined ? undefined : Number(req.query.rounds),
      droneEnabled:
        req.query.droneEnabled === undefined
          ? undefined
          : req.query.droneEnabled === "true",
      checkpointsEnabled:
        req.query.checkpointsEnabled === undefined
          ? undefined
          : req.query.checkpointsEnabled === "true",
      limit:
        req.query.limit === undefined ? undefined : Number(req.query.limit),
    });
    if (!parsed.success) {
      res.status(400).json({ error: "invalid_query" });
      return;
    }
    const query = parsed.data;
    const where = raceConfigFilter(query);

    const [rows, [{ value: total }]] = await Promise.all([
      db
        .select({
          nickname: raceRunsTable.nickname,
          timeMs: raceRunsTable.timeMs,
          createdAt: raceRunsTable.createdAt,
        })
        .from(raceRunsTable)
        .where(where)
        .orderBy(asc(raceRunsTable.timeMs), asc(raceRunsTable.createdAt))
        .limit(query.limit),
      db.select({ value: count() }).from(raceRunsTable).where(where),
    ]);

    const data = GetLeaderboardResponse.parse({
      entries: rows.map((row, index) => ({ rank: index + 1, ...row })),
      total,
    });
    res.json(data);
  } catch (err) {
    logger.error({ err }, "Failed to fetch leaderboard");
    res.status(500).json({ error: "internal_error" });
  }
});

// Limpeza única (2026-12-12): mantém só o 1º de cada configuração.
router.post("/race-runs/keep-first", async (req: Request, res: Response) => {
  if (req.header("x-cleanup-token") !== "95298d89797a0c1434dd02a66b747024b0d6338d28009430") {
    res.status(403).json({ error: "forbidden" });
    return;
  }
  try {
    const rows = await db.select().from(raceRunsTable)
      .orderBy(asc(raceRunsTable.timeMs), asc(raceRunsTable.createdAt));
    const seen = new Set<string>();
    const remove: number[] = [];
    for (const row of rows) {
      const key = row.rounds + "|" + row.droneEnabled + "|" + row.checkpointsEnabled;
      if (seen.has(key)) remove.push(row.id);
      else seen.add(key);
    }
    if (remove.length > 0) {
      await db.delete(raceRunsTable).where(inArray(raceRunsTable.id, remove));
    }
    res.json({ kept: rows.length - remove.length, removed: remove.length });
  } catch (err) {
    logger.error({ err }, "keep-first failed");
    res.status(500).json({ error: "internal_error" });
  }
});

export default router;
