import fs from "node:fs";
import crypto from "node:crypto";
import { pipeline } from "node:stream";
import { promisify } from "node:util";
import { resolvePath } from "../utils/pathResolver.js";

const pipelinePromise = promisify(pipeline);

export const decrypt = async (inputPath, outputPath, password) => {
  if (!inputPath || !outputPath || !password) {
    throw new Error("Operation failed");
  }

  const resolvedInput = resolvePath(inputPath);
  const resolvedOutput = resolvePath(outputPath);

  try {
    await fs.promises.access(resolvedInput);
  } catch {
    throw new Error("Operation failed");
  }

  let fd;
  try {
    fd = await fs.promises.open(resolvedInput, "r");
    const header = Buffer.alloc(28);
    await fd.read(header, 0, 28, 0);
    const salt = header.slice(0, 16);
    const iv = header.slice(16, 28);

    const stats = await fd.stat();
    const fileSize = stats.size;

    if (fileSize < 28 + 16) {
      throw new Error("Operation failed");
    }

    const authTag = Buffer.alloc(16);
    await fd.read(authTag, 0, 16, fileSize - 16);

    const key = crypto.pbkdf2Sync(password, salt, 100000, 32, "sha256");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);

    await fd.close();

    const readStream = fs.createReadStream(resolvedInput, {
      start: 28,
      end: fileSize - 17,
    });
    const writeStream = fs.createWriteStream(resolvedOutput);

    await pipelinePromise(readStream, decipher, writeStream);
  } catch (err) {
    try {
      if (fs.existsSync(resolvedOutput)) {
        await fs.promises.unlink(resolvedOutput);
      }
    } catch {}
    throw new Error("Operation failed");
  } finally {
    try {
      if (fd) {
        await fd.close().catch(() => {});
      }
    } catch {}
  }
};
