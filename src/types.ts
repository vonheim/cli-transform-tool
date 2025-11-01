export type InputFormat = 'json' | 'jsonlines' | 'csv' | 'mysql';
export type OutputFormat = 'json' | 'csv' | 'tsv';

export type Row = Record<string, any>;

export interface ParseOptions {
  format?: InputFormat;
}

export interface FormatOptions {
  format: OutputFormat;
}

export interface TransformOptions {
  code: string;
}
