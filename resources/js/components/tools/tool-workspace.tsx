import type {HTMLAttributes, PropsWithChildren} from 'react';
import {cn} from '@/lib/utils';

type WorkspaceKind = 'file';
type WorkspaceState = 'idle' | 'configured' | 'processing' | 'success' | 'validation-error' | 'processing-error';

/**
 * @deprecated Legacy single-file workspace retired by UI-TOOL-ROLLOUT-016.
 * Tool pages now compose `ToolSingleFileStage`, `ToolSettingsSection` and the
 * shared result components. Kept for reference and safe deletion.
 */
export function ToolWorkspace({children, className, kind, state = 'idle', ...props}: PropsWithChildren<HTMLAttributes<HTMLElement> & {kind: WorkspaceKind; state?: WorkspaceState}>) {
    return <section data-workspace-kind={kind} data-workspace-state={state} className={cn('rounded-xl border bg-white p-4 shadow-sm sm:p-6', className)} {...props}>{children}</section>;
}

export function FileToolWorkspace(props: Omit<Parameters<typeof ToolWorkspace>[0], 'kind'>) { return <ToolWorkspace kind="file" {...props}/>; }
