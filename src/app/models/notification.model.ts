export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface ToastNotification {
  readonly id: number;
  readonly type: NotificationType;
  readonly message: string;
}
