import { Router, type IRouter, type Request, type Response } from "express";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { and, asc, count, eq, lt, or } from "drizzle-orm";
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
};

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
    if (tokenKey && rawToken) {
      const payload = verifyRunToken(rawToken, tokenKey);
      const elapsed = payload ? Date.now() - payload.iat : -1;
      if (
        !payload ||
        payload.rounds !== body.rounds ||
        payload.droneEnabled !== body.droneEnabled ||
        payload.checkpointsEnabled !== body.checkpointsEnabled ||
        body.timeMs > elapsed + 3_000 ||
        elapsed > body.timeMs + 15 * 60_000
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

export default router;
