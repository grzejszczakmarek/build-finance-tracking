import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { signal } from '@angular/core';
import { AuthService } from './shared/services/auth.service';
import {
  ArchitectureService,
  Architecture,
  ARCHITECTURE_LABELS,
  ARCHITECTURE_OPTIONS,
} from './shared/services/architecture.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  currentUser = toSignal(this.authService.currentUser$);
  isMenuOpen = signal(false);

  archService = inject(ArchitectureService);
  architectureOptions = ARCHITECTURE_OPTIONS;
  architectureLabels = ARCHITECTURE_LABELS;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  toggleMenu(): void {
    this.isMenuOpen.update(v => !v);
  }

  setArchitecture(arch: Architecture): void {
    this.archService.setArchitecture(arch);
  }
}
