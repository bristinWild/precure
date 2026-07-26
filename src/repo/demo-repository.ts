import { createHash } from 'crypto';

export const DEFAULT_DEMO_REPOSITORY_URL =
  'https://github.com/bristinWild/precure';

export function demoRepositoryUrl(): string {
  return (
    process.env.PRECURE_DEMO_REPOSITORY_URL?.trim() ||
    DEFAULT_DEMO_REPOSITORY_URL
  );
}

export function demoRepositoryId(): string {
  const normalizedUrl = demoRepositoryUrl()
    .replace(/\.git$/, '')
    .replace(/\/$/, '')
    .toLowerCase();
  return createHash('sha256').update(normalizedUrl).digest('hex');
}
