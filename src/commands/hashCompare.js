import fs from "node:fs";
import crypto from "node:crypto";
import { pipeline } from "node:stream";
import { promisify } from "node:util";
import { resolvePath } from "../utils/pathResolver.js";

const pipelinePromise = promisify(pipeline);

export const compareHash = async (
  inputPath,
  hashFilePath,
  algorithm = "sha256",
) => {
  if (!inputPath || !hashFilePath) {
    throw new Error("Operation failed");
  }

  const resolvedInput = resolvePath(inputPath);
  const resolvedHashFile = resolvePath(hashFilePath);

  if (!fs.existsSync(resolvedInput) || !fs.existsSync(resolvedHashFile)) {
    throw new Error("Operation failed");
  }

  const supportedAlgorithms = crypto.getHashes();
  if (!supportedAlgorithms.includes(algorithm.toLowerCase())) {
    throw new Error("Operation failed");
  }

  try {
    const hash = crypto.createHash(algorithm.toLowerCase());
    const readStream = fs.createReadStream(resolvedInput);
    await pipelinePromise(readStream, hash);
    const calculatedHash = hash.digest("hex");

    const expectedHashContent = await fs.promises.readFile(
      resolvedHashFile,
      "utf8",
    );
    const expectedHash = expectedHashContent.trim().toLowerCase();

    if (calculatedHash.toLowerCase() === expectedHash) {
      console.log("OK");
    } else {
      console.log("MISMATCH");
    }
  } catch (err) {
    throw new Error("Operation failed");
  }
};
