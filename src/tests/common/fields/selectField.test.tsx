import { useState } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { UseFormRegister } from "react-hook-form";
import SelectField, { renderSelectOptions } from "../../../common/fields/selectField";
import type { SelectOption } from "../../../types/field";

const SAMPLE_OPTIONS: SelectOption[] = [
  { value: "hot", label: "Hot" },
  { value: "mild", label: "Mild" },
];

function OptionsHost({
  options,
  placeholderOption,
}: {
  options: SelectOption[];
  placeholderOption?: SelectOption;
}) {
  return <select data-testid="options-host">{renderSelectOptions(options, placeholderOption)}</select>;
}

describe("renderSelectOptions", () => {
  describe("nominal case", () => {
    it("renders one option per entry with value and label", () => {
      render(<OptionsHost options={SAMPLE_OPTIONS} />);

      expect(screen.getByRole("option", { name: "Hot" })).toHaveAttribute("value", "hot");
      expect(screen.getByRole("option", { name: "Mild" })).toHaveAttribute("value", "mild");
    });

    it("renders a hidden disabled placeholder before options when placeholderOption is provided", () => {
      render(
        <OptionsHost
          options={SAMPLE_OPTIONS}
          placeholderOption={{ value: "", label: "— Choisir —" }}
        />,
      );

      const placeholder = screen.getByText("— Choisir —");
      expect(placeholder.tagName).toBe("OPTION");
      expect(placeholder).toHaveAttribute("value", "");
      expect(placeholder).toHaveAttribute("hidden");
      expect(placeholder).toHaveAttribute("disabled");
      expect(screen.getByRole("option", { name: "Hot" })).toBeInTheDocument();
    });
  });

  describe("edge cases", () => {
    it("renders no options when the list is empty and placeholder is omitted", () => {
      render(<OptionsHost options={[]} />);

      expect(screen.getByTestId("options-host").children).toHaveLength(0);
    });

    it("renders only the placeholder when options is empty", () => {
      render(
        <OptionsHost options={[]} placeholderOption={{ value: "", label: "— Choisir —" }} />,
      );

      expect(screen.getByText("— Choisir —")).toBeInTheDocument();
      expect(screen.queryByRole("option", { name: "Hot" })).not.toBeInTheDocument();
    });

    it("supports option values and labels that are empty strings", () => {
      render(
        <OptionsHost
          options={[
            { value: "", label: "Automatique (navigateur)" },
            { value: "FR", label: "France" },
          ]}
        />,
      );

      expect(screen.getByRole("option", { name: "Automatique (navigateur)" })).toHaveAttribute(
        "value",
        "",
      );
      expect(screen.getByRole("option", { name: "France" })).toHaveAttribute("value", "FR");
    });

    it("renders a single option without placeholder", () => {
      render(<OptionsHost options={[{ value: "only", label: "Only one" }]} />);

      expect(screen.getByRole("option", { name: "Only one" })).toBeInTheDocument();
      expect(screen.getAllByRole("option")).toHaveLength(1);
    });
  });
});

describe("SelectField", () => {
  const mockRegister = vi.fn(() => ({}));

  const defaultFormProps = {
    id: "category",
    name: "category_id" as const,
    register: mockRegister as unknown as UseFormRegister<{ category_id: string }>,
    options: SAMPLE_OPTIONS,
  };

  const defaultControlledProps = {
    id: "market-country",
    htmlFor: "market-country",
    label: "Pays",
    value: "FR",
    onChange: vi.fn(),
    options: [
      { value: "", label: "Automatique (navigateur)" },
      { value: "FR", label: "France (EUR)" },
    ] as SelectOption[],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("react-hook-form mode (register)", () => {
    describe("nominal case", () => {
      it("renders a select with options and registers the field by name", () => {
        render(<SelectField {...defaultFormProps} />);

        expect(screen.getByRole("combobox")).toHaveAttribute("id", "category");
        expect(screen.getByRole("combobox")).toHaveClass("ds-input-radius");
        expect(screen.getByRole("option", { name: "Hot" })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "Mild" })).toBeInTheDocument();
        expect(mockRegister).toHaveBeenCalledWith("category_id");
      });
    });

    describe("edge cases", () => {
      it("renders without options when options prop is omitted", () => {
        render(
          <SelectField
            id="empty"
            name="category_id"
            register={defaultFormProps.register}
          />,
        );

        expect(screen.getByRole("combobox")).toBeInTheDocument();
        expect(screen.getByRole("combobox").children).toHaveLength(0);
      });

      it("renders placeholder option when placeholderOption is provided", () => {
        render(
          <SelectField
            {...defaultFormProps}
            placeholderOption={{ value: "", label: "Choose one" }}
          />,
        );

        const placeholder = screen.getByText("Choose one");
        expect(placeholder).toHaveAttribute("hidden");
        expect(placeholder).toHaveAttribute("disabled");
      });

      it("applies disabled and required attributes when provided", () => {
        render(<SelectField {...defaultFormProps} disabled required />);

        const select = screen.getByRole("combobox");
        expect(select).toBeDisabled();
        expect(select).toBeRequired();
      });

      it("forwards accessibility attributes to the select", () => {
        render(
          <SelectField
            {...defaultFormProps}
            ariaDescribedBy="category-hint"
            ariaInvalid
          />,
        );

        const select = screen.getByRole("combobox");
        expect(select).toHaveAttribute("aria-describedby", "category-hint");
        expect(select).toHaveAttribute("aria-invalid", "true");
      });

      it("does not wrap in FieldWrapper when label is passed (wrapper is InputFieldForm's job)", () => {
        render(<SelectField {...defaultFormProps} label="Catégorie" error="Erreur catégorie" />);

        expect(screen.queryByText("Catégorie")).not.toBeInTheDocument();
        expect(screen.queryByText("Erreur catégorie")).not.toBeInTheDocument();
        expect(screen.getByRole("combobox")).toBeInTheDocument();
      });

      it("uses error id as aria-describedby when ariaDescribedBy is omitted and error is set", () => {
        render(<SelectField {...defaultFormProps} error="Required" />);

        expect(screen.getByRole("combobox")).toHaveAttribute(
          "aria-describedby",
          "category-error",
        );
      });
    });
  });

  describe("controlled mode (value + onChange)", () => {
    describe("nominal case", () => {
      it("renders FieldWrapper with label and a controlled select bound to value", () => {
        const onChange = vi.fn();
        render(<SelectField {...defaultControlledProps} onChange={onChange} />);

        expect(screen.getByText("Pays")).toBeInTheDocument();
        const select = screen.getByLabelText("Pays");
        expect(select).toHaveValue("FR");
        expect(select).toHaveClass("ds-input-radius");
        expect(screen.getByRole("option", { name: "Automatique (navigateur)" })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "France (EUR)" })).toBeInTheDocument();
      });

      it("calls onChange and updates the select when the parent applies the new value", () => {
        const onChange = vi.fn();

        function ControlledHarness() {
          const [value, setValue] = useState("FR");
          return (
            <SelectField
              {...defaultControlledProps}
              value={value}
              onChange={(event) => {
                onChange(event);
                setValue(event.target.value);
              }}
            />
          );
        }

        render(<ControlledHarness />);
        const select = screen.getByLabelText("Pays");
        fireEvent.change(select, { target: { value: "" } });

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(select).toHaveValue("");
      });
    });

    describe("edge cases", () => {
      it("renders only the select when label is omitted", () => {
        render(
          <SelectField
            id="bare-select"
            value="hot"
            onChange={vi.fn()}
            options={SAMPLE_OPTIONS}
          />,
        );

        expect(screen.queryByRole("combobox", { name: /./ })).not.toBeInTheDocument();
        expect(screen.getByRole("combobox")).toHaveAttribute("id", "bare-select");
        expect(screen.getByRole("combobox")).toHaveValue("hot");
      });

      it("links label to select via htmlFor when htmlFor differs from id", () => {
        render(
          <SelectField
            {...defaultControlledProps}
            id="market-country-select"
            htmlFor="market-country-select"
          />,
        );

        expect(screen.getByText("Pays")).toHaveAttribute("for", "market-country-select");
      });

      it("supports empty string value (auto market option)", () => {
        render(
          <SelectField
            {...defaultControlledProps}
            value=""
            onChange={vi.fn()}
          />,
        );

        expect(screen.getByLabelText("Pays")).toHaveValue("");
      });

      it("shows error message and additional content inside FieldWrapper", () => {
        render(
          <SelectField
            {...defaultControlledProps}
            error="Marché indisponible"
            additionalContent={<p>Texte d’aide</p>}
          />,
        );

        expect(screen.getByRole("alert")).toHaveTextContent("Marché indisponible");
        expect(screen.getByText("Texte d’aide")).toBeInTheDocument();
        expect(screen.getByLabelText("Pays")).toHaveAttribute(
          "aria-describedby",
          "market-country-error",
        );
      });

      it("applies disabled on the controlled select", () => {
        render(<SelectField {...defaultControlledProps} disabled />);

        expect(screen.getByLabelText("Pays")).toBeDisabled();
      });
    });
  });
});
