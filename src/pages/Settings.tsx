import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import {
  KeyRound,
  Palette,
  LogOut,
  Camera,
  Trash2,
  Database,
  RotateCcw,
  Bot,
  Copy,
  Check,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useConfirm } from '@/context/ConfirmContext';
import { seedDemoData } from '@/lib/demoData';
import {
  buildMcpClientConfig,
  createMcpToken,
  getMcpEndpointUrl,
  listMcpTokens,
  revokeMcpToken,
} from '@/lib/mcpTokens';
import { hasBrowserWebMcp } from '@/lib/webmcp';
import type { McpTokenRecord } from '@/types';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background';
const DANGER_FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-background';

export const Settings: React.FC = () => {
  const { user, userDoc, userRole, userNumber, updateUserProfile, resetPassword, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const confirm = useConfirm();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [saving, setSaving] = useState(false);
  const [uploadingPic, setUploadingPic] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mcpTokens, setMcpTokens] = useState<McpTokenRecord[]>([]);
  const [loadingTokens, setLoadingTokens] = useState(false);
  const [creatingToken, setCreatingToken] = useState(false);
  const [newTokenLabel, setNewTokenLabel] = useState('');
  const [allowTokenDelete, setAllowTokenDelete] = useState(false);
  const [revealedToken, setRevealedToken] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<'key' | 'config' | 'url' | null>(null);
  const webMcpAvailable = hasBrowserWebMcp();
  const mcpEndpointUrl = getMcpEndpointUrl();

  const refreshMcpTokens = useCallback(async () => {
    if (!user?.uid) {
      setMcpTokens([]);
      return;
    }
    setLoadingTokens(true);
    try {
      const items = await listMcpTokens(user.uid);
      setMcpTokens(items);
    } catch (err) {
      console.error('Failed to load MCP tokens:', err);
    } finally {
      setLoadingTokens(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    void refreshMcpTokens();
  }, [refreshMcpTokens]);

  const handleCopyText = async (text: string, field: 'key' | 'config' | 'url') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      toast.success(field === 'config' ? 'MCP JSON config copied' : field === 'key' ? 'API key copied' : 'Endpoint URL copied');
      window.setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 2000);
    } catch {
      toast.error('Clipboard copy blocked by browser');
    }
  };

  const handleCreateMcpToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) return;
    setCreatingToken(true);
    try {
      const { rawToken, record } = await createMcpToken(
        user.uid,
        newTokenLabel.trim() || 'Personal Agent',
        allowTokenDelete
      );
      setMcpTokens((prev) => [record, ...prev]);
      setRevealedToken(rawToken);
      setNewTokenLabel('');
      setAllowTokenDelete(false);
      toast.success('MCP API key created. Copy it now — it will not be shown again.');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create MCP API key';
      toast.error(message);
    } finally {
      setCreatingToken(false);
    }
  };

  const handleRevokeMcpToken = async (token: McpTokenRecord) => {
    const confirmed = await confirm({
      title: 'Revoke MCP API key?',
      message: `Agents using "${token.label}" (${token.prefix}…) will immediately lose access to your Mornigami workspace.`,
      confirmText: 'Revoke key',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await revokeMcpToken(token.id);
      setMcpTokens((prev) => prev.filter((item) => item.id !== token.id));
      toast.success(`Revoked "${token.label}"`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to revoke MCP API key';
      toast.error(message);
    }
  };

  const profilePic = userDoc?.profilePicUrl || userDoc?.photoURL || user?.photoURL;

  const resizeImageToBase64 = (file: File, maxDimension = 200): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxDimension) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            }
          } else {
            if (height > maxDimension) {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context unavailable'));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = reject;
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handlePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be smaller than 2MB');
      return;
    }

    setUploadingPic(true);
    try {
      const base64 = await resizeImageToBase64(file, 160);
      await updateUserProfile(displayName || user?.displayName || 'User', base64);
      toast.success('Profile picture updated!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      toast.error(`Failed to update picture: ${msg}`);
    } finally {
      setUploadingPic(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePicture = async () => {
    const ok = await confirm({
      title: 'Remove Profile Picture',
      message: 'Are you sure you want to remove your profile picture?',
      confirmText: 'Remove Picture',
      variant: 'danger',
    });
    if (!ok) return;
    setUploadingPic(true);
    try {
      await updateUserProfile(displayName || user?.displayName || 'User', '');
      toast.success('Profile picture removed');
    } catch {
      toast.error('Failed to remove picture');
    } finally {
      setUploadingPic(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      await updateUserProfile(displayName.trim(), profilePic || undefined);
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetPass = async () => {
    if (!user?.email) return;
    try {
      await resetPassword(user.email);
      toast.success(`Password reset link dispatched to ${user.email}`);
    } catch {
      toast.error('Failed to send reset email.');
    }
  };

  const handleRestoreDemoData = async () => {
    const ok = await confirm({
      title: 'Restore demo workspace',
      message:
        'This replaces the habits, tasks, finance records, playlists and rewards in this browser with a fresh demo workspace. Your account and theme are kept.',
      confirmText: 'Restore demo data',
    });
    if (!ok) return;

    const written = seedDemoData(true);
    if (written.length === 0) {
      toast.error('Could not write demo data. Check that this browser allows local storage.');
      return;
    }
    toast.success('Demo workspace restored. Reloading…');
    window.setTimeout(() => window.location.reload(), 700);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-in fade-in-50 duration-300">
      <div>
        <h1 className="font-display text-3xl font-black text-primary">Account Settings</h1>
        <p className="mt-1 text-sm font-medium text-text-secondary">
          Manage your Mornigami identity, password security, and theme preferences.
        </p>
      </div>

      {/* Account Info Card */}
      <Card className="space-y-5 rounded-2xl p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {/* Avatar Upload Area */}
          <div className="shrink-0">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handlePictureUpload}
              className="hidden"
              tabIndex={-1}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingPic}
              aria-label={profilePic ? 'Change profile picture' : 'Upload profile picture'}
              className={cn(
                'group relative block cursor-pointer overflow-hidden rounded-2xl border-2 border-border shadow-sm transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60',
                FOCUS_RING
              )}
            >
              {profilePic ? (
                <img src={profilePic} alt="" className="h-20 w-20 object-cover" />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center bg-primary text-3xl font-black text-primary-foreground">
                  {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
              <span className="absolute inset-0 flex items-center justify-center bg-primary/45 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                <Camera className="h-5 w-5 text-primary-foreground" aria-hidden="true" />
              </span>
            </button>
            <span className="mt-1.5 block text-center text-xs text-text-secondary">
              {uploadingPic ? 'Uploading…' : 'Change photo'}
            </span>
          </div>

          {/* User Details and Picture Upload Controls */}
          <div className="flex-1 space-y-2">
            <h2 className="font-display text-xl font-bold text-text-primary">
              {user?.displayName || 'Anonymous Folder'}
            </h2>
            <p className="text-xs text-text-secondary">{user?.email}</p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {userNumber && (
                <span className="rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                  User ID: #{userNumber}
                </span>
              )}
              <span className="rounded-md border border-border bg-background px-2 py-0.5 text-xs font-bold text-text-secondary">
                Role: {userRole}
              </span>
            </div>

            {/* Picture Upload Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={uploadingPic}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'h-9 cursor-pointer gap-1.5 px-3 text-xs font-bold transition-all active:scale-[0.98]',
                  FOCUS_RING
                )}
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{uploadingPic ? 'Uploading...' : 'Upload Picture'}</span>
              </Button>

              {profilePic && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={uploadingPic}
                  onClick={handleRemovePicture}
                  className={cn(
                    'h-9 cursor-pointer gap-1.5 px-2.5 text-xs font-bold text-danger transition-all hover:bg-danger/10 active:scale-[0.98]',
                    DANGER_FOCUS_RING
                  )}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </Button>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-3 border-t border-border/60 pt-3">
          <div className="space-y-1.5">
            <label
              htmlFor="display-name"
              className="block text-sm font-semibold text-text-primary"
            >
              Display Name
            </label>
            <Input
              id="display-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your username"
              autoComplete="name"
              className="focus-visible:ring-offset-background"
            />
          </div>
          <Button
            type="submit"
            disabled={saving}
            size="sm"
            className={cn(
              'h-10 cursor-pointer text-xs font-bold transition-all active:scale-[0.98]',
              FOCUS_RING
            )}
          >
            {saving ? 'Saving...' : 'Update Display Name'}
          </Button>
        </form>
      </Card>

      {/* Security & Password */}
      <Card className="space-y-4 rounded-2xl p-6">
        <div className="flex items-center gap-2 text-text-primary">
          <KeyRound className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="font-display text-base font-bold">Password &amp; Security</h2>
        </div>
        <p className="text-xs text-text-secondary">
          Dispatch an automated password reset email link to update your secure login credentials.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={handleResetPass}
          className={cn(
            'h-10 cursor-pointer text-xs font-bold transition-all active:scale-[0.98]',
            FOCUS_RING
          )}
        >
          Send Password Reset Email
        </Button>
      </Card>

      {/* Agent Access (MCP) */}
      <Card className="space-y-4 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-text-primary">
            <Bot className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="font-display text-base font-bold">Agent Access (MCP)</h2>
          </div>
          <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-semibold text-text-secondary">
            {webMcpAvailable ? 'Browser WebMCP active' : 'Remote HTTP MCP ready'}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-text-secondary">
          Connect external personal agents (Claude, Antigravity, Cursor, Codex, or custom bots) to read and
          manage your tasks, habits, finance, and playlists over Streamable HTTP MCP. Actions taken by an agent
          never award XP or Points.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2">
          <div className="min-w-0">
            <span className="block text-[11px] font-semibold text-text-secondary">MCP endpoint</span>
            <code className="block truncate bg-transparent p-0 font-mono text-xs text-text-primary">
              {mcpEndpointUrl}
            </code>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleCopyText(mcpEndpointUrl, 'url')}
            className={cn('h-8 shrink-0 gap-1.5 text-xs font-semibold', FOCUS_RING)}
          >
            {copiedField === 'url' ? (
              <Check className="h-3.5 w-3.5 text-success-ink" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copiedField === 'url' ? 'Copied' : 'Copy URL'}</span>
          </Button>
        </div>

        {!user ? (
          <p className="rounded-xl border border-border bg-background px-3.5 py-3 text-xs text-text-secondary">
            Sign in to generate and revoke personal MCP API keys for your cloud workspace.
          </p>
        ) : (
          <div className="space-y-4 border-t border-border pt-4">
            <form onSubmit={handleCreateMcpToken} className="space-y-3">
              <div className="space-y-1.5">
                <label htmlFor="mcp-key-label" className="block text-sm font-semibold text-text-primary">
                  Key label
                </label>
                <Input
                  id="mcp-key-label"
                  value={newTokenLabel}
                  onChange={(e) => setNewTokenLabel(e.target.value)}
                  placeholder="e.g. Personal Assistant"
                  maxLength={60}
                  className="focus-visible:ring-offset-background"
                />
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background px-3.5 py-2.5">
                <div>
                  <label htmlFor="mcp-allow-delete" className="block text-xs font-semibold text-text-primary">
                    Allow delete actions
                  </label>
                  <p className="text-[11px] text-text-secondary">
                    Off by default. Lets the agent delete tasks, habits, or expenses.
                  </p>
                </div>
                <Switch
                  id="mcp-allow-delete"
                  checked={allowTokenDelete}
                  onCheckedChange={setAllowTokenDelete}
                  aria-label="Allow delete actions"
                />
              </div>

              <Button
                type="submit"
                size="sm"
                disabled={creatingToken}
                className={cn('h-10 gap-1.5 text-xs font-bold', FOCUS_RING)}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{creatingToken ? 'Generating…' : 'Generate MCP API Key'}</span>
              </Button>
            </form>

            {revealedToken && (
              <div
                data-agent-secret=""
                className="space-y-3 rounded-xl border border-warning/40 bg-warning-bg p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-warning-ink">
                    Save this key now — it will not be shown again
                  </p>
                  <button
                    type="button"
                    onClick={() => setRevealedToken(null)}
                    className="text-xs font-semibold text-text-secondary hover:text-text-primary cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
                <code className="block break-all rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs text-text-primary">
                  {revealedToken}
                </code>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyText(revealedToken, 'key')}
                    className={cn('h-9 gap-1.5 text-xs font-semibold', FOCUS_RING)}
                  >
                    {copiedField === 'key' ? (
                      <Check className="h-3.5 w-3.5 text-success-ink" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedField === 'key' ? 'Key copied' : 'Copy API key'}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleCopyText(buildMcpClientConfig(revealedToken, mcpEndpointUrl), 'config')}
                    className={cn('h-9 gap-1.5 text-xs font-semibold', FOCUS_RING)}
                  >
                    {copiedField === 'config' ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedField === 'config' ? 'Config copied' : 'Copy MCP JSON config'}</span>
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-text-secondary">
                Active keys ({mcpTokens.length})
              </h3>
              {loadingTokens ? (
                <p className="text-xs text-text-secondary">Loading keys…</p>
              ) : mcpTokens.length === 0 ? (
                <p className="rounded-xl border border-border bg-background px-3.5 py-3 text-xs text-text-secondary">
                  No active MCP keys yet. Generate one above to connect your personal agent.
                </p>
              ) : (
                <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
                  {mcpTokens.map((token) => (
                    <li key={token.id} className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-semibold text-text-primary">
                            {token.label}
                          </span>
                          <span className="rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                            {token.allowDelete ? 'Read, Write & Delete' : 'Read & Write'}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-text-secondary">
                          {token.prefix}… · Created {new Date(token.createdAt).toLocaleDateString()}
                          {token.lastUsedAt
                            ? ` · Last used ${new Date(token.lastUsedAt).toLocaleDateString()}`
                            : ' · Never used'}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        data-agent-confirm="Revokes this MCP API key"
                        onClick={() => handleRevokeMcpToken(token)}
                        className={cn(
                          'h-9 gap-1.5 px-2.5 text-xs font-semibold text-danger hover:bg-danger/10',
                          DANGER_FOCUS_RING
                        )}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Revoke</span>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* Preferences */}
      <Card className="space-y-4 rounded-2xl p-6">
        <div className="flex items-center gap-2 text-text-primary">
          <Palette className="h-5 w-5 text-secondary" aria-hidden="true" />
          <h2 className="font-display text-base font-bold">Theme Appearance</h2>
        </div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <label htmlFor="theme-switch" className="block text-sm font-semibold text-text-primary">
              Dark mode
            </label>
            <p className="text-xs text-text-secondary">
              Currently using the <span className="capitalize">{theme}</span> theme.
            </p>
          </div>
          <button
            id="theme-switch"
            type="button"
            role="switch"
            aria-checked={theme === 'dark'}
            onClick={toggleTheme}
            className={cn(
              'relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 active:scale-[0.98]',
              FOCUS_RING,
              theme === 'dark' ? 'border-primary bg-primary' : 'border-border bg-background'
            )}
          >
            <span
              className={cn(
                'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-surface shadow-sm ring-1 ring-border transition-transform duration-200 motion-reduce:transition-none',
                theme === 'dark' ? 'translate-x-6' : 'translate-x-0.5'
              )}
              aria-hidden="true"
            />
          </button>
        </div>
      </Card>

      {/* Demo Workspace */}
      <Card className="space-y-4 rounded-2xl p-6">
        <div className="flex items-center gap-2 text-text-primary">
          <Database className="h-5 w-5 text-success" aria-hidden="true" />
          <h2 className="font-display text-base font-bold">Demo Workspace</h2>
        </div>
        <p className="text-xs text-text-secondary">
          This build ships with a ready-made workspace — five habits, a to-do list, a finance cycle,
          two playlists, focus history and level progress — so every page has something to show.
          This demo workspace is stored in this browser and stays with it between sign-ins.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRestoreDemoData}
            className={cn(
              'h-10 cursor-pointer gap-1.5 text-xs font-bold transition-all active:scale-[0.98]',
              FOCUS_RING
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restore demo data</span>
          </Button>
          <span className="text-xs text-text-secondary">
            Replaces this browser&apos;s workspace with a fresh demo.
          </span>
        </div>
      </Card>

      {/* Danger Zone / Logout */}
      <Card className="space-y-3 rounded-2xl border-danger/30 bg-danger/5 p-6">
        <h2 className="font-display text-base font-bold text-danger">Session Control</h2>
        <p className="text-xs text-text-secondary">
          Sign out of your Mornigami session. Your demo workspace stays saved in this browser.
        </p>
        <Button
          variant="destructive"
          size="sm"
          onClick={handleSignOut}
          className={cn(
            'h-10 cursor-pointer gap-1.5 text-xs font-bold shadow-sm transition-all hover:bg-danger/90 hover:shadow-md active:scale-[0.98]',
            DANGER_FOCUS_RING
          )}
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign Out of Hub</span>
        </Button>
      </Card>
    </div>
  );
};
