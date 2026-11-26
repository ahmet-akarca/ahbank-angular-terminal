import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sparkline',
  standalone: true,
  template: `
    <svg viewBox="0 0 100 28" class="sparkline" preserveAspectRatio="none" aria-hidden="true">
      <polyline
        fill="none"
        [attr.stroke]="positive ? 'var(--positive)' : 'var(--negative)'"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        [attr.points]="points"
      />
    </svg>
  `,
  styles: [
    `
      .sparkline {
        width: 72px;
        height: 22px;
        display: block;
      }
    `,
  ],
})
export class SparklineComponent {
  @Input() positive = true;
  @Input() seed = 1;

  get points(): string {
    const base = [16, 14, 17, 13, 15, 11, 12, 8];
    const coords = base.map((y, idx) => {
      const offset = ((this.seed * (idx + 3)) % 5) - 2;
      const adjustedY = this.positive ? y + offset : 28 - (y + offset);
      const x = Math.round((idx / (base.length - 1)) * 96) + 2;
      return `${x},${Math.max(2, Math.min(26, adjustedY))}`;
    });
    return coords.join(' ');
  }
}
