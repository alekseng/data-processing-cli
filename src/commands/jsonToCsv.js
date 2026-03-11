import fs from "node:fs";
import { Transform, pipeline } from "node:stream";
import { promisify } from "node:util";
import { resolvePath } from "../utils/pathResolver.js";

const pipelinePromise = promisify(pipeline);

class JSONToCSVTransform extends Transform {
  constructor() {
    super();
    this.buffer = "";
  }

  _transform(chunk, encoding, callback) {
    this.buffer += chunk.toString();
    callback();
  }

  _flush(callback) {
    try {
      const data = JSON.parse(this.buffer);
      if (!Array.isArray(data)) {
        return callback(new Error("Input must be a JSON array"));
      }

      if (data.length > 0) {
        const headers = Object.keys(data[0]);
        this.push(headers.join(",") + "\n");

        data.forEach((obj) => {
          const row = headers.map((header) => obj[header] ?? "").join(",");
          this.push(row + "\n");
        });
      }
      callback();
    } catch (err) {
      callback(new Error("Invalid JSON"));
    }
  }
}

export const jsonToCsv = async (inputPath, outputPath) => {
  if (!inputPath || !outputPath) {
    throw new Error("Operation failed");
  }

  const resolvedInput = resolvePath(inputPath);
  const resolvedOutput = resolvePath(outputPath);

  if (!fs.existsSync(resolvedInput)) {
    throw new Error("Operation failed");
  }

  const readStream = fs.createReadStream(resolvedInput);
  const writeStream = fs.createWriteStream(resolvedOutput);

  try {
    await pipelinePromise(readStream, new JSONToCSVTransform(), writeStream);
  } catch (err) {
    throw new Error("Operation failed");
  }
};
