/** LeetCode's language slug -> display name and Shiki grammar. Unknown slugs fall back to plain text. */
const LANGS: Record<string, { label: string; shiki: string }> = {
  python: { label: 'Python', shiki: 'python' },
  python3: { label: 'Python', shiki: 'python' },
  cpp: { label: 'C++', shiki: 'cpp' },
  c: { label: 'C', shiki: 'c' },
  java: { label: 'Java', shiki: 'java' },
  csharp: { label: 'C#', shiki: 'csharp' },
  javascript: { label: 'JavaScript', shiki: 'javascript' },
  typescript: { label: 'TypeScript', shiki: 'typescript' },
  golang: { label: 'Go', shiki: 'go' },
  rust: { label: 'Rust', shiki: 'rust' },
  kotlin: { label: 'Kotlin', shiki: 'kotlin' },
  swift: { label: 'Swift', shiki: 'swift' },
  ruby: { label: 'Ruby', shiki: 'ruby' },
  scala: { label: 'Scala', shiki: 'scala' },
  php: { label: 'PHP', shiki: 'php' },
  dart: { label: 'Dart', shiki: 'dart' },
  racket: { label: 'Racket', shiki: 'racket' },
  erlang: { label: 'Erlang', shiki: 'erlang' },
  elixir: { label: 'Elixir', shiki: 'elixir' },
  mysql: { label: 'MySQL', shiki: 'sql' },
  mssql: { label: 'SQL Server', shiki: 'sql' },
  oraclesql: { label: 'Oracle SQL', shiki: 'sql' },
  postgresql: { label: 'PostgreSQL', shiki: 'sql' },
  bash: { label: 'Bash', shiki: 'bash' },
};

export const langLabel = (slug: string): string => LANGS[slug]?.label ?? slug;
export const shikiLang = (slug: string): string => LANGS[slug]?.shiki ?? 'text';
