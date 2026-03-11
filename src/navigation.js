import fs from "node:fs/promises";
import path from "node:path";
import { getCurrentDir, setCurrentDir } from "./utils/pathResolver.js";

export const up = () => {
  const currentDir = getCurrentDir();
  const parentDir = path.dirname(currentDir);
  setCurrentDir(parentDir);
};

export const cd = async (targetPath) => {
  if (!targetPath) {
    throw new Error("Operation failed");
  }

  const currentDir = getCurrentDir();
  const resolvedPath = path.resolve(currentDir, targetPath);

  try {
    const stats = await fs.stat(resolvedPath);
    if (stats.isDirectory()) {
      setCurrentDir(resolvedPath);
    } else {
      throw new Error("Operation failed");
    }
  } catch (error) {
    throw new Error("Operation failed");
  }
};

export const ls = async () => {
  const currentDir = getCurrentDir();
  try {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });

    const folders = entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => ({ name: entry.name, type: "folder" }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const files = entries
      .filter((entry) => entry.isFile())
      .map((entry) => ({ name: entry.name, type: "file" }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const result = [...folders, ...files];

    if (result.length === 0) return;

    const maxNameLength = Math.max(...result.map((item) => item.name.length));

    result.forEach((item) => {
      const padding = " ".repeat(maxNameLength - item.name.length + 2);
      console.log(`${item.name}${padding}[${item.type}]`);
    });
  } catch (error) {
    throw new Error("Operation failed");
  }
};
