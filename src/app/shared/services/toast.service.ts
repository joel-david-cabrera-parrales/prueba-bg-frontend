import { Injectable, signal } from '@angular/core';

export type ToastTone = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: number;
  tone: ToastTone;
  title: string;
  message: string;
  duration: number;
  exiting: boolean;
}

const DEFAULT_DURATION: Record<ToastTone, number> = {
  success: 4500,
  error: 8000,
  warning: 6500,
  info: 4500,
};

const EXIT_DURATION = 180;
const MAX_VISIBLE_TOASTS = 3;

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly messages = signal<ToastMessage[]>([]);

  private nextId = 0;
  private readonly autoDismissTimers = new Map<number, number>();
  private readonly exitTimers = new Map<number, number>();

  success(title: string, message: string): void {
    this.show('success', title, message);
  }

  error(title: string, message: string): void {
    this.show('error', title, message);
  }

  warning(title: string, message: string): void {
    this.show('warning', title, message);
  }

  info(title: string, message: string): void {
    this.show('info', title, message);
  }

  dismiss(id: number): void {
    const toast = this.messages().find((message) => message.id === id);
    if (!toast || toast.exiting) {
      return;
    }

    this.clearTimer(this.autoDismissTimers, id);
    this.messages.update((messages) =>
      messages.map((message) => (message.id === id ? { ...message, exiting: true } : message)),
    );

    const timer = window.setTimeout(() => {
      this.messages.update((messages) => messages.filter((message) => message.id !== id));
      this.exitTimers.delete(id);
    }, EXIT_DURATION);
    this.exitTimers.set(id, timer);
  }

  private show(tone: ToastTone, title: string, message: string): void {
    const toast: ToastMessage = {
      id: ++this.nextId,
      tone,
      title,
      message,
      duration: DEFAULT_DURATION[tone],
      exiting: false,
    };

    const visibleMessages = this.messages();
    for (const removed of visibleMessages.slice(MAX_VISIBLE_TOASTS - 1)) {
      this.clearTimer(this.autoDismissTimers, removed.id);
      this.clearTimer(this.exitTimers, removed.id);
    }

    this.messages.set([toast, ...visibleMessages.slice(0, MAX_VISIBLE_TOASTS - 1)]);
    this.autoDismissTimers.set(toast.id, window.setTimeout(() => this.dismiss(toast.id), toast.duration));
  }

  private clearTimer(timers: Map<number, number>, id: number): void {
    const timer = timers.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timers.delete(id);
    }
  }
}
