import { app } from "./app";
import { env } from "./lib/env";
import { prisma } from "./lib/prisma";

const server = app.listen(env.PORT, (err) => {
  if (err) {
    throw err;
  }

  console.log(`App listening on port ${env.PORT}...`);
});

const shutdown = () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
