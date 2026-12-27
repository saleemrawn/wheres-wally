import express from "express";
import cors from "cors";
import * as routes from "./routes/routes";
import { errorHandler, notFound } from "./middleware/error-handler";
import { env } from "./lib/env";

const app = express();

app.set("trust proxy", env.TRUST_PROXY);

app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());
app.use("/api/characters", routes.character);
app.use("/api/games", routes.game);
app.use("/api/illustrations", routes.illustration);
app.use("/api/leaderboards", routes.leaderboard);
app.use(notFound);
app.use(errorHandler);

export { app };
