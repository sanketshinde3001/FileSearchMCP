import * as fs from "fs/promises";
import {
  SearchOptions,
  SearchResult,
  SearchMatch,
  CountOptions,
  CountResult,
  ReplaceOptions,
  ReplaceResult,
} from "./types.js";

export async function searchInFile(options: SearchOptions): Promise<SearchResult> {
  const {
    filepath,
    keyword,
    caseSensitive = false,
    wholeWord = false,
    contextLines = 0,
    startLine = 1,
    endLine,
  } = options;

  const fileContent = await fs.readFile(filepath, "utf-8");
  const lines = fileContent.split("\n");

  const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let pattern: RegExp;
  if (wholeWord) {
    pattern = new RegExp(`\\b${escapedKeyword}\\b`, caseSensitive ? "g" : "gi");
  } else {
    pattern = new RegExp(escapedKeyword, caseSensitive ? "g" : "gi");
  }

  const matches: SearchMatch[] = [];
  const effectiveEndLine = endLine || lines.length;

  for (let i = startLine - 1; i < effectiveEndLine && i < lines.length; i++) {
    const line = lines[i];
    const lineMatches = line.match(pattern);

    if (lineMatches && lineMatches.length > 0) {
      const match: SearchMatch = {
        lineNumber: i + 1,
        content: line.trim(),
        matchCount: lineMatches.length,
      };

      if (contextLines > 0) {
        match.contextBefore = [];
        match.contextAfter = [];

        for (let j = Math.max(0, i - contextLines); j < i; j++) {
          match.contextBefore.push(lines[j].trim());
        }

        for (let j = i + 1; j <= Math.min(lines.length - 1, i + contextLines); j++) {
          match.contextAfter.push(lines[j].trim());
        }
      }

      matches.push(match);
    }
  }

  const totalMatches = matches.reduce((sum, m) => sum + m.matchCount, 0);

  return {
    file: filepath,
    keyword: keyword,
    options: {
      caseSensitive,
      wholeWord,
      contextLines,
    },
    totalMatches,
    linesWithMatches: matches.length,
    matches,
  };
}

export async function countOccurrences(options: CountOptions): Promise<CountResult> {
  const { filepath, keyword, caseSensitive = false } = options;

  const fileContent = await fs.readFile(filepath, "utf-8");
  const lines = fileContent.split("\n");

  const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(escapedKeyword, caseSensitive ? "g" : "gi");

  const allMatches = fileContent.match(pattern);
  const totalOccurrences = allMatches ? allMatches.length : 0;

  let linesWithMatches = 0;
  for (const line of lines) {
    if (pattern.test(line)) {
      linesWithMatches++;
    }
    pattern.lastIndex = 0;
  }

  return {
    file: filepath,
    keyword,
    totalOccurrences,
    linesWithMatches,
    totalLines: lines.length,
  };
}

export async function replaceInFile(options: ReplaceOptions): Promise<ReplaceResult> {
  const { filepath, searchKeyword, replaceWith, caseSensitive = false, dryRun = true } = options;

  const fileContent = await fs.readFile(filepath, "utf-8");
  const lines = fileContent.split("\n");

  const escapedKeyword = searchKeyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(escapedKeyword, caseSensitive ? "g" : "gi");

  let replacementsMade = 0;
  const newLines: string[] = [];
  const preview: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const matches = line.match(pattern);

    if (matches) {
      const newLine = line.replace(pattern, replaceWith);
      newLines.push(newLine);
      replacementsMade += matches.length;

      if (dryRun && preview.length < 10) {
        preview.push(`Line ${i + 1}: "${line.trim()}" -> "${newLine.trim()}"`);
      }
    } else {
      newLines.push(line);
    }
  }

  if (!dryRun && replacementsMade > 0) {
    await fs.writeFile(filepath, newLines.join("\n"), "utf-8");
  }

  return {
    file: filepath,
    searchKeyword,
    replaceWith,
    replacementsMade,
    dryRun,
    preview: dryRun ? preview : undefined,
  };
}
