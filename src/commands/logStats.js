import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { Worker } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import { resolvePath } from "../utils/pathResolver.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const logStats = async (inputPath, outputPath) => {
  if (!inputPath || !outputPath) {
    throw new Error("Operation failed");
  }

  const resolvedInput = resolvePath(inputPath);
  const resolvedOutput = resolvePath(outputPath);

  try {
    const stats = await fs.promises.stat(resolvedInput);
    const fileSize = stats.size;

    const numWorkers = os.cpus().length || 1;
    const chunkSize = Math.floor(fileSize / numWorkers);
    const workerPromises = [];

    const fd = await fs.promises.open(resolvedInput, "r");

    for (let i = 0; i < numWorkers; i++) {
      const start = i * chunkSize;
      let end = i === numWorkers - 1 ? fileSize - 1 : (i + 1) * chunkSize - 1;

      let adjustedStart = start;
      if (i > 0) {
        const buffer = Buffer.alloc(1);
        let currentPos = start;
        while (currentPos < fileSize) {
          await fd.read(buffer, 0, 1, currentPos);
          currentPos++;
          if (buffer[0] === 10) {
            adjustedStart = currentPos;
            break;
          }
        }
      }

      let adjustedEnd = end;
      if (i < numWorkers - 1) {
        const buffer = Buffer.alloc(1);
        let currentPos = end;
        while (currentPos < fileSize) {
          await fd.read(buffer, 0, 1, currentPos);
          currentPos++;
          if (buffer[0] === 10) {
            adjustedEnd = currentPos - 1;
            break;
          }
        }
      }

      if (adjustedStart > adjustedEnd && i < numWorkers - 1) continue;

      workerPromises.push(runWorker(resolvedInput, adjustedStart, adjustedEnd));
    }

    await fd.close();

    const results = await Promise.all(workerPromises);

    const merged = {
      total: 0,
      levels: {},
      status: { "2xx": 0, "3xx": 0, "4xx": 0, "5xx": 0 },
      paths: {},
      responseTimeSum: 0,
    };

    results.forEach((res) => {
      merged.total += res.total;
      merged.responseTimeSum += res.responseTimeSum;

      for (const [lvl, count] of Object.entries(res.levels)) {
        merged.levels[lvl] = (merged.levels[lvl] || 0) + count;
      }

      for (const [stat, count] of Object.entries(res.status)) {
        merged.status[stat] += count;
      }

      for (const [p, count] of Object.entries(res.paths)) {
        merged.paths[p] = (merged.paths[p] || 0) + count;
      }
    });

    const topPaths = Object.entries(merged.paths)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([path, count]) => ({ path, count }));

    const finalStats = {
      total: merged.total,
      levels: merged.levels,
      status: merged.status,
      topPaths: topPaths,
      avgResponseTimeMs:
        merged.total > 0
          ? parseFloat((merged.responseTimeSum / merged.total).toFixed(2))
          : 0,
    };

    await fs.promises.writeFile(
      resolvedOutput,
      JSON.stringify(finalStats, null, 2),
    );
  } catch (err) {
    throw new Error("Operation failed");
  }
};

function runWorker(filePath, start, end) {
  return new Promise((resolve, reject) => {
    const workerPath = path.join(__dirname, "..", "workers", "logWorker.js");
    const worker = new Worker(workerPath, {
      workerData: { filePath, start, end },
    });
    worker.on("message", resolve);
    worker.on("error", reject);
    worker.on("exit", (code) => {
      if (code !== 0)
        reject(new Error(`Worker stopped with exit code ${code}`));
    });
  });
}
