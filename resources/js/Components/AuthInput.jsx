import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import InputError from '@/Components/InputError';

export default function AuthInput({
    id,
    label,
    type = 'text',
    icon: Icon,
    value,
    onChange,
    placeholder,
    error,
    autoComplete,
    autoFocus = false,
}) {
    const [visible, setVisible] = useState(false);
    const isPassword = type === 'password';

    return (
        <div>
            <label htmlFor={id} className="sr-only">
                {label}
            </label>

            <div
                className={`flex h-11 items-center gap-2.5 rounded-[10px] border bg-white px-3.5 transition focus-within:border-enset-900 focus-within:ring-1 focus-within:ring-enset-900 ${
                    error ? 'border-red-400' : 'border-slate-300'
                }`}
            >
                {Icon && <Icon className="h-[18px] w-[18px] shrink-0 text-slate-400" />}

                <input
                    id={id}
                    name={id}
                    type={isPassword && visible ? 'text' : type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    autoFocus={autoFocus}
                    className="h-full w-full border-0 bg-transparent p-0 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-0"
                />

                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setVisible(!visible)}
                        aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                        className="text-slate-400 hover:text-slate-600"
                    >
                        {visible ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                    </button>
                )}
            </div>

            <InputError message={error} className="mt-1.5" />
        </div>
    );
}