import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import path from "path";
import { auditLogsTable, db, pool } from "@workspace/db";
import router from "./routes";
import { logger } from "./lib/logger";

const PgSession = connectPgSimple(session);

const app: Express = express();

const sessionSecret = process.env.SESSION_SECRET || (
  process.env.NODE_ENV === "production"
    ? null
    : "mtrs-local-development-secret"
);

if (process.env.NODE_ENV === "production" && !sessionSecret) {
  throw new Error("SESSION_SECRET must be set in production");
}

const isProduction = process.env.NODE_ENV === "production";
const configuredOrigins = process.env.APP_ORIGIN
  ?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = [
  ...(configuredOrigins ?? []),
  ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
];

if (isProduction && !allowedOrigins.length) {
  throw new Error("APP_ORIGIN or VERCEL_URL must be set in production");
}

if (isProduction) {
  app.set("trust proxy", 1);
}

app.use((req, _res, next) => {
  const requestUrl = new URL(req.url ?? "/", `https://${req.headers.host ?? "localhost"}`);
  const routePath = requestUrl.searchParams.get("_vercel_path");
  if (routePath === null) {
    next();
    return;
  }

  requestUrl.searchParams.delete("_vercel_path");
  const query = requestUrl.searchParams.toString();
  req.url = `/api/${routePath}${query ? `?${query}` : ""}`;
  next();
});

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(cors({
  origin: allowedOrigins.length ? allowedOrigins : true,
  credentials: true,
}));

app.use(session({
  store: new PgSession({
    pool,
    tableName: "admin_sessions",
    createTableIfMissing: true,
  }),
  secret: sessionSecret!,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: isProduction,
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: "lax",
  },
}));

app.use(express.json({
  limit: "2mb",
  verify: (req, _res, buffer) => {
    (req as typeof req & { rawBody?: Buffer }).rawBody = Buffer.from(buffer);
  },
}));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

app.use("/api", (req, res, next) => {
  const method = req.method.toUpperCase();
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    next();
    return;
  }

  res.once("finish", () => {
    const actor = (req as any).session?.adminUser;
    if (!actor) return;

    void db.insert(auditLogsTable).values({
      actorAdminId: actor.id,
      actorName: actor.name,
      action: method,
      resource: `${req.baseUrl}${req.path}`.replace(/^\/api\/?/, "").slice(0, 500),
      requestId: String((req as any).id ?? ""),
      statusCode: res.statusCode,
    }).catch((error: unknown) => {
      logger.error({ error, actorAdminId: actor.id, method }, "Failed to write admin audit log");
    });
  });

  next();
});

app.use(express.static(path.join(process.cwd(), "public")));

app.use("/api", router);

export default app;
