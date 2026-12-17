import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { ToastComponent } from './shared/toast/toast.component';
import { HeaderComponent } from './shared/header/header.component';
import { FooterComponent } from './shared/footer/footer.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, FooterComponent, ToastComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly router = inject(Router);
  readonly authPage = toSignal(this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    map(() => !!this.router.routerState.snapshot.root.firstChild?.data['authPage']),
  ), { initialValue: false });
}
