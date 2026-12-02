import type { ReactNode } from 'react';
import SmtpSettingsForm from './SmtpSettingsForm';
import TelegramSettingsForm from './TelegramSettingsForm';
import TestNotificationPanel from './TestNotificationPanel';

interface SmtpStatus {
  configured: boolean;
  hasPassword: boolean;
  host?: string | null;
  port?: number | null;
  user?: string | null;
  fromEmail?: string | null;
  secure?: boolean;
}

interface TelegramStatus {
  configured: boolean;
  hasBotToken: boolean;
  chatId?: string | null;
}

interface NotificationsData {
  smtp: SmtpStatus;
  telegram: TelegramStatus;
}

interface Props {
  data: NotificationsData;
  onSaved: () => void;
}

function SubSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="sub">
      <h3 className="h3">{title}</h3>
      {children}
    </section>
  );
}

export default function NotificationSettings({ data, onSaved }: Props) {
  return (
    <div>
      <SubSection title="Email (SMTP)">
        <SmtpSettingsForm status={{
          ...data.smtp,
          host: data.smtp.host ?? undefined,
          user: data.smtp.user ?? undefined,
          fromEmail: data.smtp.fromEmail ?? undefined,
          port: data.smtp.port ?? undefined,
        }} onSaved={onSaved} />
      </SubSection>
      <SubSection title="Telegram">
        <TelegramSettingsForm status={{
          ...data.telegram,
          chatId: data.telegram.chatId ?? undefined,
        }} onSaved={onSaved} />
      </SubSection>
      <SubSection title="Test Notification">
        <p className="text" style={{ marginBottom: 12 }}>
          Send a test message to verify your notification provider is working.
        </p>
        <TestNotificationPanel />
      </SubSection>
    </div>
  );
}
