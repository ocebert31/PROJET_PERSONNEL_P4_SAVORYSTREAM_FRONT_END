import type { ChangeEvent, ReactNode } from "react";
import type { FieldValues, Path, UseFormRegister } from "react-hook-form";
import type { SelectOption } from "@/types/field";
import FieldWrapper from "./fieldWrapper";

const selectClassName = "ds-input-radius w-full border border-border bg-background px-4 py-3 text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25";

type SelectFieldBaseProps = {
  id: string;
  options?: SelectOption[];
  placeholderOption?: SelectOption;
  disabled?: boolean;
  required?: boolean;
  ariaDescribedBy?: string;
  ariaInvalid?: boolean;
  label?: string;
  htmlFor?: string;
  error?: string | null;
  additionalContent?: ReactNode;
};

export type SelectFieldProps<TFieldValues extends FieldValues = FieldValues> = SelectFieldBaseProps &
  (
    | {
        register: UseFormRegister<TFieldValues>;
        name: Path<TFieldValues>;
        value?: never;
        onChange?: never;
      }
    | {
        value: string;
        onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
        register?: never;
        name?: never;
      }
  );

export function renderSelectOptions(options: SelectOption[], placeholderOption?: SelectOption) {
  return (
    <>
      {placeholderOption && (
        <option value={placeholderOption.value} disabled hidden>
          {placeholderOption.label}
        </option>
      )}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </>
  );
}

function SelectField<TFieldValues extends FieldValues>({ id, options = [], placeholderOption, disabled,
  required, ariaDescribedBy, ariaInvalid, label, htmlFor, error = null,
  additionalContent, ...modeProps }: SelectFieldProps<TFieldValues>) {
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = ariaDescribedBy ?? errorId;

  const isControlled = "value" in modeProps && modeProps.value !== undefined;

  const selectElement = isControlled ? (
    <select id={id} disabled={disabled} required={required}
      aria-describedby={describedBy} aria-invalid={ariaInvalid || undefined}
      className={selectClassName} value={modeProps.value} onChange={modeProps.onChange}>
      {renderSelectOptions(options, placeholderOption)}
    </select>
  ) : (
    <select id={id} disabled={disabled} required={required}
      aria-describedby={describedBy} aria-invalid={ariaInvalid || undefined}
      className={selectClassName} {...modeProps.register(modeProps.name)}>
      {renderSelectOptions(options, placeholderOption)}
    </select>
  );

  if (!isControlled || !label) {
    return selectElement;
  }

  return (
    <FieldWrapper label={label} htmlFor={htmlFor ?? id} required={required} errorId={errorId} error={error} additionalContent={additionalContent}>
      {selectElement}
    </FieldWrapper>
  );
}

export default SelectField;
