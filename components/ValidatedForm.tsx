import type { ComponentProps, FormEvent } from 'react';

type Props = Pick<ComponentProps<'form'>, 'id' | 'className' | 'children'> & {
    rules: Record<string, (value: string) => string>;
    onSave: (values: Record<string, string>) => void;
};

export function ValidatedForm({ rules, onSave, ...props }: Props) {
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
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
        if (form.reportValidity()) onSave(values);
    }

    return <form {...props} onSubmit={submit} onInput={event => {
        const field = event.target;
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.setCustomValidity('');
    }} />;
}
