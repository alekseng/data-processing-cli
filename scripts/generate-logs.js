import fs from "node:fs";
import path from "node:path";
import { resolvePath } from "../src/utils/pathResolver.js";
import { parseArgs } from "../src/utils/argParser.js";

export const generateLogs = async (outputPath, linesCount = 500000) => {
  const resolvedOutput = resolvePath(outputPath);

  const dir = path.dirname(resolvedOutput);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const writeStream = fs.createWriteStream(resolvedOutput);

  const levels = ["INFO", "WARN", "ERROR"];
  const services = [
    "user-service",
    "order-service",
    "auth-service",
    "payment-service",
  ];
  const methods = ["GET", "POST", "PUT", "DELETE"];
  const paths = [
    "/api/users",
    "/api/orders",
    "/api/auth",
    "/api/payment",
    "/api/products",
    "/api/v1/status",
  ];
  const statusCodes = [200, 201, 301, 400, 401, 403, 404, 500, 502];

  let i = linesCount;

  function write() {
    let ok = true;
    while (i > 0 && ok) {
      const timestamp = new Date(
        Date.now() - Math.floor(Math.random() * 1000000000),
      ).toISOString();
      const level = levels[Math.floor(Math.random() * levels.length)];
      const service = services[Math.floor(Math.random() * services.length)];
      const statusCode =
        statusCodes[Math.floor(Math.random() * statusCodes.length)];
      const responseTime = Math.floor(Math.random() * 500);
      const method = methods[Math.floor(Math.random() * methods.length)];
      const path = paths[Math.floor(Math.random() * paths.length)];

      const line = `${timestamp} ${level} ${service} ${statusCode} ${responseTime} ${method} ${path}\n`;

      i--;
      if (i === 0) {
        writeStream.end(line);
      } else {
        ok = writeStream.write(line);
      }
    }
    if (i > 0) {
      writeStream.once("drain", write);
    }
  }

  return new Promise((resolve, reject) => {
    writeStream.on("finish", resolve);
    writeStream.on("error", reject);
    write();
  });
};

const args = parseArgs(process.argv.slice(2));
if (args.output) {
  const lines = args.lines ? parseInt(args.lines, 10) : 500000;
  console.log(`Generating ${lines} logs to ${args.output}...`);
  generateLogs(args.output, lines)
    .then(() => console.log("Done!"))
    .catch((err) => console.error("Failed:", err));
}
