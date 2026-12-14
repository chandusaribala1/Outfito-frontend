import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

export interface DashboardNavigationItem {
  label: string;
  route: string;
}

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <main class="portal-layout">
      <aside class="portal-sidebar" aria-label="Portal navigation">
        <a class="portal-brand" routerLink="/" aria-label="Outfito home">Outfito</a>
        <span class="portal-label">{{ portalLabel }}</span>
        <nav>
          @for (item of navigation; track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="is-active"
              [routerLinkActiveOptions]="{ exact: true }"
            >
              {{ item.label }}
            </a>
          }
        </nav>
      </aside>

      <section class="portal-content">
        <router-outlet />
      </section>
    </main>
  `,
})
export class DashboardLayoutComponent {
  @Input({ required: true }) portalLabel = '';
  @Input({ required: true }) navigation: DashboardNavigationItem[] = [];
}
