import React, { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, X, Loader2 } from "lucide-react";

interface InputFieldProps {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  label?: string;
  placeholder?: string;
  helperText?: string;
  errorMessage?: string;
  disabled?: boolean;
  invalid?: boolean;
  variant?: "filled" | "outlined" | "ghost";
  size?: "sm" | "md" | "lg";
  type?: "text" | "password" | "email" | "number";
  showClearButton?: boolean;
  showPasswordToggle?: boolean;
  loading?: boolean;
  className?: string;
  id?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  value = "",
  onChange,
  label,
  placeholder,
  helperText,
  errorMessage,
  disabled = false,
  invalid = false,
  variant = "outlined",
  size = "md",
  type = "text",
  showClearButton = false,
  showPasswordToggle = false,
  loading = false,
  className = "",
  id,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [internalValue, setInternalValue] = useState(value);
  useEffect(() => setInternalValue(value), [value]);

  const inputId = useMemo(
    () => id || `input-${Math.random().toString(36).slice(2, 9)}`,
    [id]
  );

  const isPassword = type === "password";
  const actualType = isPassword && showPassword ? "text" : type;
  const hasError = invalid || !!errorMessage;

  const currentValue = onChange ? value : internalValue;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!onChange) setInternalValue(e.target.value);
    onChange?.(e);
  };

  const handleClear = () => {
    const syntheticEvent = {
      target: { value: "" },
      currentTarget: { value: "" },
    } as unknown as React.ChangeEvent<HTMLInputElement>;
    if (!onChange) setInternalValue("");
    onChange?.(syntheticEvent);
  };

  const sizeClasses = {
    sm: "h-9 px-3 text-sm",
    md: "h-11 px-4 text-base",
    lg: "h-12 px-4 text-lg",
  } as const;

  const baseField =
    "w-full rounded-lg transition-all duration-150 outline-none placeholder:text-gray-400";
  const focusRing =
    "focus-visible:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500";
  const disabledCls = disabled ? "opacity-60 cursor-not-allowed" : "cursor-text";

  const variantClasses = {
    filled: `bg-gray-50 border border-gray-300 ${focusRing} ${
      hasError ? "border-red-500 ring-red-100 focus:ring-red-100" : ""
    }`,
    outlined: `bg-white border-2 ${
      hasError ? "border-red-500" : "border-gray-300 hover:border-gray-400"
    } ${focusRing}`,
    ghost: `bg-transparent border-b-2 rounded-none ${
      hasError ? "border-red-500" : "border-gray-300 hover:border-gray-400"
    } focus:border-blue-500 focus:ring-0`,
  } as const;

  // figure out how many right-side adornments are visible
  const showClear = !loading && showClearButton && !!currentValue && !disabled;
  const showPwToggle =
    !loading && isPassword && showPasswordToggle && !disabled;

  const iconCount = (loading ? 1 : 0) + (showClear ? 1 : 0) + (showPwToggle ? 1 : 0);
  const rightPad =
    iconCount >= 3
      ? "pr-20"
      : iconCount === 2
      ? "pr-16"
      : iconCount === 1
      ? "pr-10"
      : "";

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className={`mb-1 block text-sm font-medium ${
            hasError ? "text-red-700" : "text-gray-700"
          }`}
        >
          {label}
        </label>
      )}

      <div className="relative">
        <input
          {...props}
          id={inputId}
          type={actualType}
          value={currentValue}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled || loading}
          className={[
            baseField,
            sizeClasses[size],
            variantClasses[variant],
            disabledCls,
            rightPad, // reserve room for icons
            "shadow-sm focus:shadow",
            className,
          ].join(" ")}
          aria-invalid={hasError || undefined}
          aria-describedby={
            hasError
              ? `${inputId}-error`
              : helperText
              ? `${inputId}-helper`
              : undefined
          }
        />

        {/* Right adornments grouped to avoid overlap */}
        <div className="pointer-events-auto absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {loading && (
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          )}

          {showClear && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded p-1 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
              aria-label="Clear input"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {showPwToggle && (
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="rounded p-1 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {hasError && errorMessage ? (
        <p id={`${inputId}-error`} className="mt-1 text-sm text-red-600">
          {errorMessage}
        </p>
      ) : helperText ? (
        <p id={`${inputId}-helper`} className="mt-1 text-sm text-gray-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};
