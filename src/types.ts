export type InputFormat = 'json' | 'jsonlines' | 'csv' | 'mysql' | 'bson';
export type OutputFormat = 'json' | 'csv' | 'tsv' | 'bson';

export type Row = Record<string, any>;

export interface FormatMetadata {
  isBinary: boolean;
}

export const FORMAT_METADATA: Record<string, FormatMetadata> = {
  json: { isBinary: false },
  jsonlines: { isBinary: false },
  csv: { isBinary: false },
  tsv: { isBinary: false },
  mysql: { isBinary: false },
  bson: { isBinary: true },
};

export interface ParseOptions {
  format?: InputFormat;
}

export interface FormatOptions {
  format: OutputFormat;
}

export interface TransformOptions {
  code: string;
}
