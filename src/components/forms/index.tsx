import { useId, type ComponentProps, type ReactNode } from "react";
type Field = {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  id?: string;
};
export const FormLabel = ({
  required,
  children,
  ...props
}: ComponentProps<"label"> & { required?: boolean }) => (
  <label className="type-label" {...props}>
    {children}
    {required && <span aria-hidden> *</span>}
  </label>
);
export const Description = (props: ComponentProps<"p">) => (
  <p className="type-helper" {...props} />
);
export const Validation = (props: ComponentProps<"p">) => (
  <p className="type-error" role="alert" {...props} />
);
function FieldShell({
  label,
  hint,
  error,
  required,
  id,
  children,
  check,
}: Field & {
  check?: boolean;
  children: (attrs: {
    id: string;
    required?: boolean;
    "aria-describedby"?: string;
    "aria-invalid": boolean;
  }) => ReactNode;
}) {
  const unique = useId(),
    key = id ?? unique;
  const desc = [hint && key + "-hint", error && key + "-error"]
    .filter(Boolean)
    .join(" ");
  const input = children({
    id: key,
    required,
    "aria-describedby": desc || undefined,
    "aria-invalid": !!error,
  });
  return (
    <div className="field">
      {check && input}
      <FormLabel htmlFor={key} required={required}>
        {label}
      </FormLabel>
      {!check && input}
      {hint && <Description id={key + "-hint"}>{hint}</Description>}
      {error && <Validation id={key + "-error"}>{error}</Validation>}
    </div>
  );
}
type InputProps = Field &
  Omit<ComponentProps<"input">, "type" | "children"> & {
    type?: "text" | "email" | "password" | "search" | "checkbox";
  };
export function Input({
  label,
  hint,
  error,
  required,
  id,
  type = "text",
  ...props
}: InputProps) {
  return (
    <FieldShell
      {...{ label, hint, error, required, id }}
      check={type === "checkbox"}
    >
      {(attrs) => <input {...props} type={type} {...attrs} />}
    </FieldShell>
  );
}
export const Checkbox = (props: Omit<InputProps, "type">) => (
  <Input {...props} type="checkbox" />
);
export function Textarea({
  label,
  hint,
  error,
  required,
  id,
  ...props
}: Field & ComponentProps<"textarea">) {
  return (
    <FieldShell {...{ label, hint, error, required, id }}>
      {(attrs) => <textarea {...props} {...attrs} />}
    </FieldShell>
  );
}
export function Select({
  label,
  hint,
  error,
  required,
  id,
  ...props
}: Field & ComponentProps<"select">) {
  return (
    <FieldShell {...{ label, hint, error, required, id }}>
      {(attrs) => <select {...props} {...attrs} />}
    </FieldShell>
  );
}
export function RadioGroup({
  label,
  options,
  onChange,
  required,
  disabled,
}: Pick<Field, "label" | "required"> & {
  options: string[];
  onChange?: (value: string) => void;
  disabled?: boolean;
}) {
  const group = useId();
  return (
    <fieldset disabled={disabled}>
      <legend>
        {label}
        {required && " *"}
      </legend>
      {options.map((option) => (
        <label key={option} className="choice">
          <input
            type="radio"
            name={group}
            value={option}
            required={required}
            onChange={() => onChange?.(option)}
          />
          {option}
        </label>
      ))}
    </fieldset>
  );
}
