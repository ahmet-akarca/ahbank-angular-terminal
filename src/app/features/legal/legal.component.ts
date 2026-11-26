import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';

interface LegalDoc {
  readonly id: string;
  readonly label: string;
  readonly title: string;
  readonly body: string;
}

const LEGAL_DOCS: readonly LegalDoc[] = [
  {
    id: 'corporate',
    label: 'Corporate',
    title: 'About AhBank Financial Terminal',
    body: 'AhBank is a modern frontend financial markets terminal built with Angular, TypeScript, SCSS, and RxJS. It provides unified access to FX, precious metals, commodities, economic calendars, and portfolio tracking.',
  },
  {
    id: 'terms',
    label: 'Terms of Use',
    title: 'Terms & Conditions',
    body: 'Market quotes displayed in this application are simulated for demonstration and engineering portfolio purposes and do not constitute financial advice.',
  },
  {
    id: 'privacy',
    label: 'Privacy & KVKK',
    title: 'Privacy Policy & Data Protection',
    body: 'Notes and theme preferences are stored locally in your browser via localStorage. No personal data is transmitted to external servers in this demo build.',
  },
  {
    id: 'cookies',
    label: 'Cookies',
    title: 'Cookie & Storage Policy',
    body: 'AhBank uses browser localStorage strictly to persist your UI theme (dark/light) and personal trading notepad entries.',
  },
];

@Component({
  selector: 'app-legal',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="legal-page">
      <h1>Corporate &amp; Legal</h1>
      <nav class="tabs">
        @for (doc of docs; track doc.id) {
          <a
            [routerLink]="['/legal', doc.id]"
            class="tab"
            [class.active]="(activeDoc$ | async)?.id === doc.id"
          >
            {{ doc.label }}
          </a>
        }
      </nav>

      @if (activeDoc$ | async; as doc) {
        <article class="doc-card">
          <h2>{{ doc.title }}</h2>
          <p>{{ doc.body }}</p>
        </article>
      }
    </section>
  `,
  styles: [
    `
      .legal-page {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        max-width: 820px;
      }
      h1 {
        margin: 0;
        font-size: 1.4rem;
      }
      .tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }
      .tab {
        padding: 0.4rem 0.8rem;
        border-radius: 8px;
        border: 1px solid var(--border-subtle);
        background: var(--bg-surface);
        color: var(--text-secondary);
        font-size: 0.84rem;
        &.active {
          background: var(--bg-surface-elevated);
          color: var(--text-primary);
          border-color: var(--brand-accent);
        }
      }
      .doc-card {
        background: var(--bg-surface);
        border: 1px solid var(--border-subtle);
        border-radius: 10px;
        padding: 1.5rem;
        h2 {
          margin: 0 0 0.65rem;
          font-size: 1.15rem;
        }
        p {
          margin: 0;
          color: var(--text-secondary);
          line-height: 1.65;
        }
      }
    `,
  ],
})
export class LegalComponent {
  private readonly route = inject(ActivatedRoute);
  readonly docs = LEGAL_DOCS;

  readonly activeDoc$ = this.route.paramMap.pipe(
    map((params) => {
      const id = params.get('section') || 'corporate';
      return LEGAL_DOCS.find((d) => d.id === id) ?? LEGAL_DOCS[0];
    }),
  );
}
