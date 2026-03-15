import { parentPort, workerData } from "node:worker_threads";
import fs from "node:fs";

const { filePath, start, end } = workerData;

const stats = {
  total: 0,
  levels: {},
  status: { "2xx": 0, "3xx": 0, "4xx": 0, "5xx": 0 },
  paths: {},
  responseTimeSum: 0,
};

const readStream = fs.createReadStream(filePath, { start, end });

let buffer = "";

readStream.on("data", (chunk) => {
  buffer += chunk.toString();
  const lines = buffer.split("\n");
  buffer = lines.pop();

  for (const line of lines) {
    processLine(line);
  }
});

readStream.on("end", () => {
  if (buffer) {
    processLine(buffer);
  }
  parentPort.postMessage(stats);
});

function processLine(line) {
  const parts = line.trim().split(/\s+/);
  if (parts.length < 7) return;

  const [timestamp, level, service, statusCode, responseTime, method, path] =
    parts;

  stats.total++;

  stats.levels[level] = (stats.levels[level] || 0) + 1;

  const statusClass = statusCode[0] + "xx";
  if (stats.status[statusClass] !== undefined) {
    stats.status[statusClass]++;
  }

  stats.paths[path] = (stats.paths[path] || 0) + 1;

  stats.responseTimeSum += parseInt(responseTime, 10) || 0;
}
