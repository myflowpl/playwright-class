import { expect } from '@playwright/test';

export function wait(page) {
    return expect(page.locator('.spinner')).toBeHidden()
}