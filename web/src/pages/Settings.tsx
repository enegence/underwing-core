import { useState, useEffect } from 'react';
import { get } from '../lib/api';
import OwnerSettings from '../components/settings/OwnerSettings';
import DeploymentSettings from '../components/settings/DeploymentSettings';
import NotificationSettings from '../components/settings/NotificationSettings';
import StorageSettings from '../components/settings/StorageSettings';
import RelaySettings from '../components/settings/RelaySettings';
import SecuritySettings from '../components/settings/SecuritySettings';
import PacketSettings from '../components/settings/PacketSettings';
import DangerZone from '../components/settings/DangerZone';
import { PageHead, PageState } from '../components/ui';

interface SettingsData {
  owner: { displayName: string; email: string; phone: string | null; timezone: string };
  deployment: { mode: string };
  notifications: {
    smtp: { configured: boolean; hasPassword: boolean; host?: string | null; port?: number | null; user?: string | null; fromEmail?: string | null; secure?: boolean };
    telegram: { configured: boolean; hasBotToken: boolean; chatId?: string | null };
  };
  storage: { s3Configured: boolean; bucket?: string | null; region?: string | null; prefix?: string | null; endpoint?: string | null; forcePathStyle?: boolean; hasAccessKey: boolean; lastVerifiedAt?: string | null };
  relay: { enabled: boolean; relayUrl?: string | null; apiKeyConfigured: boolean; lastHeartbeatAt?: string | null };
  security: { totpEnabled: boolean };
  packets: { retentionDays: number | null };
}

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'deployment', label: 'Deployment' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'storage', label: 'Storage' },
  { id: 'relay', label: 'Relay' },
  { id: 'security', label: 'Security' },
  { id: 'packets', label: 'Packets' },
  { id: 'danger', label: 'Danger Zone' },
] as const;

type TabId = typeof TABS[number]['id'];

export default function Settings() {
  const [activeTab, setActiveTab] = useState<TabId>('profile');
  const [data, setData] = useState<SettingsData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const d = await get<SettingsData>('/api/settings');
      setData(d);
    } catch {
      setError('Failed to load settings');
    }
  }

  if (!data) {
    return <PageState error={error} />;
  }

  return (
    <>
      <PageHead title="Settings" />

      <div className="set">
        <div className="set-index">
          {TABS.map(tab => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`set-tab${tab.id === 'danger' ? ' danger' : ''}`}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="set-body">
          <h2 className="h2">
            {TABS.find(t => t.id === activeTab)?.label}
          </h2>

          {activeTab === 'profile' && (
            <OwnerSettings data={data.owner} onSaved={load} />
          )}
          {activeTab === 'deployment' && (
            <DeploymentSettings data={data.deployment} onSaved={load} />
          )}
          {activeTab === 'notifications' && (
            <NotificationSettings data={data.notifications} onSaved={load} />
          )}
          {activeTab === 'storage' && (
            <StorageSettings data={data.storage} onSaved={load} />
          )}
          {activeTab === 'relay' && (
            <RelaySettings data={data.relay} onSaved={load} />
          )}
          {activeTab === 'security' && (
            <SecuritySettings data={data.security} onSaved={load} />
          )}
          {activeTab === 'packets' && (
            <PacketSettings data={data.packets} onSaved={load} />
          )}
          {activeTab === 'danger' && (
            <DangerZone />
          )}
        </div>
      </div>
    </>
  );
}
