import { codeToHtml } from 'shiki';
import { shikiLang } from './langs';

/** Highlighted HTML (Shiki escapes the source), with light and dark colors as CSS variables. */
export async function highlight(code: string, lang: string): Promise<string> {
  try {
    return await codeToHtml(code, {
      lang: shikiLang(lang),
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    });
  } catch {
    return await codeToHtml(code, { lang: 'text', themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false });
  }
}
