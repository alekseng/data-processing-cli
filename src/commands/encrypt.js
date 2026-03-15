import fs from "node:fs";
import crypto from "node:crypto";
import { pipeline } from "node:stream";
import { promisify } from "node:util";
import { resolvePath } from "../utils/pathResolver.js";

const pipelinePromise = promisify(pipeline);

export const encrypt = async (inputPath, outputPath, password) => {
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

  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);

  const key = crypto.pbkdf2Sync(password, salt, 100000, 32, "sha256");

  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  const readStream = fs.createReadStream(resolvedInput);
  const writeStream = fs.createWriteStream(resolvedOutput);

  writeStream.write(salt);
  writeStream.write(iv);

  try {
    await pipelinePromise(readStream, cipher, writeStream);
    const authTag = cipher.getAuthTag();

    await fs.promises.appendFile(resolvedOutput, authTag);
  } catch (err) {
    throw new Error("Operation failed");
  }
};
