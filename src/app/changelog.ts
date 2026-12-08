import { ChangeDetectionStrategy, Component, inject, resource } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import type { Token } from 'marked';

import { changelogUrl, fetchRepositoryFile } from './github';
import { LanguagePreference } from './language';
import { Reveal } from './reveal';

interface Release {
  version: string;
  date: string;
  notes: Token[];
}

const releaseHeading = /^\[?v?(\d+\.\d+\.\d+(?:[-+][\w.+-]+)?)\]?\s+-\s+(\d{4}-\d{2}-\d{2})$/;

async function loadChangelog(signal: AbortSignal) {
  const markdown = await fetchRepositoryFile('CHANGELOG.md', signal);
  const { Lexer, Parser, Renderer, TextRenderer } = await import('marked');
  const textRenderer = new TextRenderer();
  const parser = new Parser();
  const releases: Release[] = [];
  let current: Release | undefined;

  for (const token of Lexer.lex(markdown)) {
    if (token.type === 'heading' && token.depth === 2) {
      if (releases.length === 3) break;
      const title = parser.parseInline(token.tokens ?? [], textRenderer).trim();
      const match = releaseHeading.exec(title);
      current = match ? { version: match[1], date: match[2], notes: [] } : undefined;
      if (current) releases.push(current);
    } else {
      current?.notes.push(token);
    }
  }

  const renderer = new Renderer();
  renderer.html = () => '';
  const renderLink = renderer.link.bind(renderer);
  renderer.link = (token) => {
    const href = URL.parse(token.href, changelogUrl);
    if (href?.protocol === 'https:' || href?.protocol === 'http:') {
      return renderLink({ ...token, href: href.href });
    }
    return renderer.parser.parseInline(token.tokens);
  };

  return releases.map(({ version, date, notes }) => ({
    version,
    date,
    html: Parser.parse(notes, { renderer }),
  }));
}

@Component({
  selector: 'rcman-changelog',
  imports: [MatExpansionModule, Reveal],
  templateUrl: './changelog.html',
  styleUrl: './changelog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Changelog {
  protected readonly language = inject(LanguagePreference);
  protected readonly t = this.language.text;
  protected readonly releases = resource({
    loader: ({ abortSignal }) => loadChangelog(abortSignal),
  });
}
