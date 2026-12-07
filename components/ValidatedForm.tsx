import { useState } from 'react';
import { errorMessage } from '../lib/api';
import type { ComponentProps, FormEvent } from 'react';

type Props = Pick<ComponentProps<'form'>, 'id' | 'className' | 'children'> & {
    rules: Record<string, (value: string) => string>;
    onSave: (values: Record<string, string>) => Promise<void>;
};

export function ValidatedForm({ rules, onSave, children, ...props }: Props) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const form = event.currentTarget;
        const values: Record<string, string> = {};
        for (const [name, value] of new FormData(form)) {
            if (typeof value !== 'string') continue;
            values[name] = value.trim();
            const field = form.elements.namedItem(name);
            if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
                field.setCustomValidity(rules[name]?.(values[name]) ?? '');
            }
        }
        if (!form.reportValidity()) return;
        setError('');
        setBusy(true);
        try { await onSave(values); }
        catch (err) { setError(errorMessage(err)); }
        finally { setBusy(false); }
    }

    return <form {...props} onSubmit={submit} onInput={event => {
        const field = event.target;
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.setCustomValidity('');
    }} aria-busy={busy}>
        <fieldset className="form-fields" disabled={busy}>{children}</fieldset>
        {busy && <span role="status">Saving…</span>}
        {error && <p role="alert">{error}</p>}
    </form>;
}
