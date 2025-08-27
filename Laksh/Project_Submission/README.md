# 🎨 React UI Components – InputField & DataTable

A small component library built with *React, TypeScript, TailwindCSS, Storybook, and **lucide-react* icons.  
This project was developed as part of an assignment to implement scalable, reusable UI components with modern React patterns.

---

## 🚀 Tech Stack
- ⚛ React 18 + TypeScript
- 🎨 TailwindCSS (for styling)
- 📖 Storybook (for documentation & interactive preview)
- 🖼 lucide-react (for icons)
- ✅ Jest + React Testing Library (for basic tests)

---

## 📦 Components

### 1. InputField
A flexible input component with support for multiple states, sizes, and variants.

*Features*
- Label, placeholder, helper text & error message
- States: disabled, invalid, loading
- Variants: filled, outlined, ghost
- Sizes: sm, md, lg
- Optional: Clear button, password toggle
- Light/Dark theme support (via Tailwind)

*Props*
```ts
interface InputFieldProps {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  label?: string;
  placeholder?: string;
  helperText?: string;
  errorMessage?: string;
  disabled?: boolean;
  invalid?: boolean;
  variant?: 'filled' | 'outlined' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}
