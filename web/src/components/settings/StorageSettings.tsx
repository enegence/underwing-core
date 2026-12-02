import { useState } from 'react';
import { put, post } from '../../lib/api';
import { Field, Feedback, Stamp } from '../ui';
import { IconCheck, IconX } from '../icons';

interface StorageData {
  s3Configured: boolean;
  bucket?: string | null;
  region?: string | null;
  prefix?: string | null;
  endpoint?: string | null;
  forcePathStyle?: boolean;
  hasAccessKey: boolean;
  lastVerifiedAt?: string | null;
}

interface Props {
  data: StorageData;
  onSaved: () => void;
}

export default function StorageSettings({ data, onSaved }: Props) {
  const [endpoint, setEndpoint] = useState(data.endpoint ?? '');
  const [region, setRegion] = useState(data.region ?? 'us-east-1');
  const [bucket, setBucket] = useState(data.bucket ?? '');
  const [prefix, setPrefix] = useState(data.prefix ?? 'underwing');
  const [accessKeyId, setAccessKeyId] = useState('');
  const [secretAccessKey, setSecretAccessKey] = useState('');
  const [forcePathStyle, setForcePathStyle] = useState(data.forcePathStyle ?? false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [testResult, setTestResult] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await put('/api/settings/storage/s3', {
        endpoint: endpoint || undefined,
        region,
        bucket,
        prefix,
        accessKeyId,
        secretAccessKey: secretAccessKey || undefined,
        forcePathStyle,
      });
      setAccessKeyId('');
      setSecretAccessKey('');
      setSuccess('Storage settings saved.');
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleTest() {
    setTesting(true);
    setTestResult('');
    try {
      const result = await post<{ ok: boolean; message?: string }>('/api/settings/storage/test', {});
      setTestResult(result.ok ? 'Connection successful' : `${result.message ?? 'Test failed'}`);
    } catch (err) {
      setTestResult(err instanceof Error ? err.message : 'Test failed');
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="stack">
      <div className="row">
        <Stamp tone={data.s3Configured ? 'ok' : 'warn'} wrap>
          {data.s3Configured ? `Configured, bucket: ${data.bucket}` : 'Not configured'}
        </Stamp>
        {data.lastVerifiedAt && (
          <span className="small">
            last verified: {new Date(data.lastVerifiedAt).toLocaleDateString()}
          </span>
        )}
      </div>

      <p className="text">
        Required for Packet Mirror mode. Works with AWS S3, Cloudflare R2, MinIO, and Backblaze B2.
      </p>

      <form onSubmit={handleSubmit} className="form">
        <Field label="S3 Endpoint (blank for AWS S3)" htmlFor="storage-endpoint">
          <input id="storage-endpoint" className="input" value={endpoint} onChange={e => setEndpoint(e.target.value)} placeholder="https://your-account.r2.cloudflarestorage.com" />
        </Field>

        <div className="cols">
          <Field label="Region" htmlFor="storage-region">
            <input id="storage-region" className="input" value={region} onChange={e => setRegion(e.target.value)} required />
          </Field>
          <Field label="Prefix" htmlFor="storage-prefix">
            <input id="storage-prefix" className="input" value={prefix} onChange={e => setPrefix(e.target.value)} />
          </Field>
        </div>

        <Field label="Bucket" htmlFor="storage-bucket">
          <input id="storage-bucket" className="input" value={bucket} onChange={e => setBucket(e.target.value)} required />
        </Field>

        <Field label={<>Access Key ID{data.hasAccessKey ? ' (leave blank to keep existing)' : ''}</>} htmlFor="storage-access-key-id">
          <input id="storage-access-key-id" className="input" value={accessKeyId} onChange={e => setAccessKeyId(e.target.value)} placeholder={data.hasAccessKey ? '••••••••' : 'Enter access key ID'} />
        </Field>

        <Field label={<>Secret Access Key{data.hasAccessKey ? ' (leave blank to keep existing)' : ''}</>} htmlFor="storage-secret-access-key">
          <input id="storage-secret-access-key" className="input" type="password" value={secretAccessKey} onChange={e => setSecretAccessKey(e.target.value)} placeholder={data.hasAccessKey ? '••••••••' : 'Enter secret access key'} />
        </Field>

        <label htmlFor="storage-force-path-style" className="check">
          <input id="storage-force-path-style" type="checkbox" checked={forcePathStyle} onChange={e => setForcePathStyle(e.target.checked)} />
          <span>Force path-style URLs (required for MinIO)</span>
        </label>

        <Feedback error={error} success={success} />

        <div className="row">
          <button type="submit" disabled={saving} className="btn primary">
            {saving ? 'Saving…' : 'Save Storage'}
          </button>

          {data.s3Configured && (
            <button type="button" onClick={handleTest} disabled={testing} className="btn">
              {testing ? 'Testing…' : 'Test Connection'}
            </button>
          )}

          {testResult && (
            <span className={`msg with-icon ${testResult === 'Connection successful' ? 'ok' : 'err'}`} role="status">
              {testResult === 'Connection successful' ? <IconCheck size={16} /> : <IconX size={16} />} {testResult}
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
