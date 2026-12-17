import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationService } from '../../core/services/notification.service';
import { NotificationType } from '../../models/notification.model';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastComponent {
  readonly service = inject(NotificationService);
  readonly variants: Record<NotificationType, { title: string; icon: string }> = {
    success: { title: 'Success', icon: '\u2713' },
    error: { title: 'Error', icon: '\u00d7' },
    warning: { title: 'Warning', icon: '!' },
    info: { title: 'Information', icon: 'i' },
  };
}
