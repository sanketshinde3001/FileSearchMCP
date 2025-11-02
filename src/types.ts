export interface SearchOptions {
  filepath: string;
  keyword: string;
  caseSensitive?: boolean;
  wholeWord?: boolean;
  contextLines?: number;
  startLine?: number;
  endLine?: number;
}

export interface SearchMatch {
  lineNumber: number;
  content: string;
  matchCount: number;
  contextBefore?: string[];
  contextAfter?: string[];
}

export interface SearchResult {
  file: string;
  keyword: string;
  options: {
    caseSensitive: boolean;
    wholeWord: boolean;
    contextLines: number;
  };
  totalMatches: number;
  linesWithMatches: number;
  matches: SearchMatch[];
}

export interface CountOptions {
  filepath: string;
  keyword: string;
  caseSensitive?: boolean;
}

export interface CountResult {
  file: string;
  keyword: string;
  totalOccurrences: number;
  linesWithMatches: number;
  totalLines: number;
}

export interface ReplaceOptions {
  filepath: string;
  searchKeyword: string;
  replaceWith: string;
  caseSensitive?: boolean;
  dryRun?: boolean;
}

export interface ReplaceResult {
  file: string;
  searchKeyword: string;
  replaceWith: string;
  replacementsMade: number;
  dryRun: boolean;
  preview?: string[];
}
