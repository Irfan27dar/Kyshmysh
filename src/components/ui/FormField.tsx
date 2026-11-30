"use client";

import { useId, useState } from "react";
import { field } from "./styles";
import { EyeIcon, EyeOffIcon } from "./Icons";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  error?: string | null;
  hint?: string;
  multiline?: boolean;
  rows?: number;
};

export function FormField({ label, error, hint, multiline, rows = 5, type, required, ...rest }: Props) {
  const id = useId();
  const [show, setShow] = useState(false);
  const describedBy = [error ? `${id}-err` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
  const isPassword = type === "password";
  return (
    <div>
      <label htmlFor={id} className={field.label}>
        {label}
        {required ? <span aria-hidden className="text-rose"> *</span> : <span className="ml-1 normal-case tracking-normal text-muted">(optional)</span>}
      </label>
      <div className="relative">
        {multiline ? (
          <textarea
            id={id}
            rows={rows}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            aria-required={required}
            className={field.input}
            {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            id={id}
            type={isPassword && show ? "text" : type}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            aria-required={required}
            className={`${field.input} ${isPassword ? "pr-12" : ""}`}
            {...rest}
          />
        )}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink"
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
          >
            {show ? <EyeOffIcon width={18} height={18} /> : <EyeIcon width={18} height={18} />}
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-err`} className={field.error}>
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${id}-hint`} className={field.hint}>
          {hint}
        </p>
      )}
    </div>
  );
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
