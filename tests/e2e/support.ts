import { test } from '@playwright/test';
import type { Page } from '@playwright/test';

export interface Watched {
  readonly problems: string[];
  readonly foreignRequests: string[];
}

const pageOrigin = (): string => {
  const base = test.info().project.use.baseURL;
  if (base === undefined) {
    throw new Error('the Playwright project has no baseURL');
  }
  return new URL(base).origin;
};

export const openPage = async (page: Page, path = './'): Promise<Watched> => {
  const origin = pageOrigin();
  const problems: string[] = [];
  const foreignRequests: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') {
      problems.push(message.text());
    }
  });
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol !== 'blob:' && url.origin !== origin) {
      foreignRequests.push(request.url());
    }
  });
  await page.goto(path);
  return { problems, foreignRequests };
};
