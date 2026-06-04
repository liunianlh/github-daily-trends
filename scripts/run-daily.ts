import "dotenv/config";
import { closePool } from "../src/lib/db";
import { runDailyJob } from "../src/lib/daily-job";

runDailyJob()
  .then((result) => {
    console.log(
      JSON.stringify(
        {
          dataDate: result.report.dataDate,
          collectedRepositoryCount: result.collectedRepositoryCount,
          persisted: result.persisted,
          status: result.report.status
        },
        null,
        2
      )
    );
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
