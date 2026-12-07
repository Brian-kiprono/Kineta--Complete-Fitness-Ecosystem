import React, { Component, type ErrorInfo, type ReactNode, useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../../stores/useAppStore';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.99]';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[#E84D27] text-white hover:bg-[#D2411D] dark:bg-[#F25F3A] dark:hover:bg-[#FF714D]',
    secondary:
      'bg-white dark:bg-[#1B1F26] text-[#111317] dark:text-[#F3F4F6] border border-[#E4E4DF] dark:border-[#232832] hover:bg-[#EFEFEA] dark:hover:bg-[#232832]',
    ghost:
      'bg-transparent text-[#4B515C] dark:text-[#B4BAC4] hover:bg-[#EFEFEA] dark:hover:bg-[#1B1F26] hover:text-[#111317] dark:hover:text-[#F3F4F6]',
    danger:
      'bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-9 px-3.5 text-xs min-h-[36px]',
    md: 'h-11 px-4 text-sm min-h-[44px]',
    lg: 'h-12 px-6 text-sm min-h-[48px]',
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({
  className = '',
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`bg-white dark:bg-[#13161B] border border-[#E4E4DF] dark:border-[#232832] rounded-2xl ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Input({
  label,
  error,
  id,
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[#4B515C] dark:text-[#B4BAC4]"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full h-11 px-3.5 rounded-xl text-sm bg-white dark:bg-[#0B0D10] border ${
          error
            ? 'border-red-500'
            : 'border-[#E4E4DF] dark:border-[#232832] focus:border-[#E84D27] dark:focus:border-[#F25F3A]'
        } text-[#111317] dark:text-[#F3F4F6] placeholder:text-[#707784] transition-colors ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

export function Select({
  label,
  error,
  id,
  className = '',
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string }) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-medium text-[#4B515C] dark:text-[#B4BAC4]"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full h-11 px-3.5 rounded-xl text-sm bg-white dark:bg-[#0B0D10] border ${
          error
            ? 'border-red-500'
            : 'border-[#E4E4DF] dark:border-[#232832] focus:border-[#E84D27]'
        } text-[#111317] dark:text-[#F3F4F6] transition-colors ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

export function Textarea({
  label,
  error,
  id,
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }) {
  const areaId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={areaId}
          className="block text-xs font-medium text-[#4B515C] dark:text-[#B4BAC4]"
        >
          {label}
        </label>
      )}
      <textarea
        id={areaId}
        className={`w-full p-3.5 rounded-xl text-sm bg-white dark:bg-[#0B0D10] border ${
          error
            ? 'border-red-500'
            : 'border-[#E4E4DF] dark:border-[#232832] focus:border-[#E84D27]'
        } text-[#111317] dark:text-[#F3F4F6] placeholder:text-[#707784] transition-colors ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel = 'Filter options',
}: {
  tabs: Array<{ value: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFEFEA] dark:bg-[#1B1F26] overflow-x-auto max-w-full"
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
              active
                ? 'bg-white dark:bg-[#13161B] text-[#111317] dark:text-[#F3F4F6] shadow-xs'
                : 'text-[#4B515C] dark:text-[#B4BAC4] hover:text-[#111317] dark:hover:text-[#F3F4F6]'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} bg-white dark:bg-[#13161B] border border-[#E4E4DF] dark:border-[#232832] rounded-t-3xl sm:rounded-2xl max-h-[92vh] flex flex-col overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E4E4DF] dark:border-[#232832]">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[#111317] dark:text-[#F3F4F6] truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#707784] dark:text-[#7C8492] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4B515C] dark:text-[#B4BAC4] hover:bg-[#EFEFEA] dark:hover:bg-[#1B1F26] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white dark:bg-[#13161B] border-l border-[#E4E4DF] dark:border-[#232832] h-full flex flex-col">
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E4E4DF] dark:border-[#232832]">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[#111317] dark:text-[#F3F4F6] truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#707784] dark:text-[#7C8492] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4B515C] dark:text-[#B4BAC4] hover:bg-[#EFEFEA] dark:hover:bg-[#1B1F26] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
      <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] leading-relaxed">{message}</p>
      <div className="flex items-center justify-end gap-3 mt-6">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="py-12 px-6 text-center border border-dashed border-[#E4E4DF] dark:border-[#232832] rounded-2xl">
      <h3 className="text-base font-semibold text-[#111317] dark:text-[#F3F4F6]">{title}</h3>
      <p className="text-sm text-[#707784] dark:text-[#7C8492] max-w-md mx-auto mt-1.5">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export function Skeleton({ className = 'h-6 w-full' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-[#EFEFEA] dark:bg-[#1B1F26] ${className}`}
      aria-hidden="true"
    />
  );
}

export function ToastRegion({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#111317] dark:bg-[#1B1F26] text-white border border-[#232832] shadow-lg text-sm"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {toast.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : toast.tone === 'warning' || toast.tone === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-sky-400 shrink-0" />
            )}
            <span className="truncate">{toast.title}</span>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Kineta UI ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F7F5] dark:bg-[#0B0D10]">
          <Card className="max-w-md w-full p-6 text-center">
            <AlertTriangle className="w-8 h-8 text-[#E84D27] mx-auto mb-3" />
            <h1 className="text-lg font-semibold text-[#111317] dark:text-[#F3F4F6]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] mt-2">
              {this.state.errorMessage}
            </p>
            <div className="mt-5 flex justify-center">
              <Button onClick={() => window.location.reload()}>Reload Application</Button>
            </div>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}
