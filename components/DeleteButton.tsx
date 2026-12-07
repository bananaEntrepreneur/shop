import * as Dialog from '@radix-ui/react-alert-dialog';
import { useState } from 'react';
import { errorMessage } from '../lib/api';

export function DeleteButton({ title, message, remove }: { title: string; message: string; remove: () => Promise<void> }) {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function confirm() {
        if (busy) return;
        setBusy(true);
        try { await remove(); setOpen(false); }
        catch (err) { setError(errorMessage(err)); }
        finally { setBusy(false); }
    }
    return <Dialog.Root open={open} onOpenChange={value => {
        if (!busy) { setError(''); setOpen(value); }
    }}>
        <Dialog.Trigger asChild><button type="button" className="btn btn--danger" aria-label={'Delete ' + title}>Delete</button></Dialog.Trigger>
        <Dialog.Portal>
            <Dialog.Overlay className="dialog-overlay" />
            <Dialog.Content className="delete-dialog">
                <Dialog.Title>Delete “{title}”?</Dialog.Title>
                <Dialog.Description>{message}</Dialog.Description>
                {error && <p role="alert">{error}</p>}
                <div className="product-form-actions">
                    <Dialog.Cancel asChild><button type="button" className="btn btn--secondary" disabled={busy}>Cancel</button></Dialog.Cancel>
                    <button type="button" className="btn btn--danger" disabled={busy} onClick={confirm}>{busy ? 'Deleting…' : 'Delete'}</button>
                </div>
            </Dialog.Content>
        </Dialog.Portal>
    </Dialog.Root>;
}
