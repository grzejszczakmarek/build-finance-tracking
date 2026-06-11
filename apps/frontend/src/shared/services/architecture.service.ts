import { Injectable, signal } from '@angular/core';

export type Architecture = 'baseline' | 'hexagonal' | 'cqrs' | 'modular';

export const ARCHITECTURE_LABELS: Record<Architecture, string> = {
  baseline: 'Baseline',
  hexagonal: 'Hexagonal',
  cqrs: 'CQRS',
  modular: 'Modular',
};

export const ARCHITECTURE_OPTIONS: Architecture[] = [
  'baseline',
  'hexagonal',
  'cqrs',
  'modular',
];

const STORAGE_KEY = 'active_architecture';

@Injectable({
  providedIn: 'root',
})
export class ArchitectureService {
  private readonly architectureSignal = signal<Architecture>(
    this.loadFromStorage(),
  );

  readonly architecture = this.architectureSignal.asReadonly();

  private loadFromStorage(): Architecture {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && ARCHITECTURE_OPTIONS.includes(stored as Architecture)) {
      return stored as Architecture;
    }
    return 'baseline';
  }

  setArchitecture(arch: Architecture): void {
    this.architectureSignal.set(arch);
    localStorage.setItem(STORAGE_KEY, arch);
  }
}
