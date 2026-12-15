"use client";
import Select from "react-select";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
export type Choice = {
  value: string;
  label: string;
  isDisabled?: boolean;
  content?: ReactNode;
  menu?: ReactNode;
};
export default function StyledSelect({
  label,
  options,
  value,
  onChange,
  searchable,
  placeholder,
  disabled,
  name,
  required,
}: {
  label: string;
  options: Choice[];
  value: string;
  onChange: (value: string) => void;
  searchable?: boolean;
  placeholder?: string;
  disabled?: boolean;
  name?: string;
  required?: boolean;
}) {
  return (
    <Select<Choice>
      aria-label={label}
      instanceId={label}
      name={name}
      required={required}
      isDisabled={disabled}
      value={options.find((x) => x.value === value) || null}
      options={options}
      onChange={(option) => {
        if (option) onChange(option.value);
      }}
      isSearchable={searchable ?? true}
      placeholder={placeholder || label}
      menuPortalTarget={
        typeof document === "undefined" ? undefined : document.body
      }
      menuPosition="fixed"
      menuPlacement="auto"
      maxMenuHeight={260}
      formatOptionLabel={(x, meta) =>
        meta.context === "value" && x.content ? x.content : x.menu || x.label
      }
      components={{
        IndicatorSeparator: null,
        DropdownIndicator: () => (
          <ChevronDown size={16} className="mr-2 text-[#805f35]" aria-hidden />
        ),
      }}
      styles={{
        container: (x) => ({ ...x, minWidth: 0, fontSize: 14 }),
        control: (x, s) => ({
          ...x,
          minHeight: 46,
          cursor: "pointer",
          borderRadius: 10,
          borderColor: s.isFocused ? "#886630" : "#ded5c4",
          boxShadow: s.isFocused ? "0 0 0 2px #bc985455" : "none",
          "&:hover": { borderColor: "#886630" },
        }),
        singleValue: (x) => ({
          ...x,
          whiteSpace: "normal",
          overflow: "visible",
        }),
        menuPortal: (x) => ({ ...x, zIndex: 200 }),
        menu: (x) => ({
          ...x,
          borderRadius: 12,
          minWidth: searchable ? "min(218px, 63vw)" : undefined,
          background: "#fffdf8",
          boxShadow: "0 6px 28px #39260d28",
          fontSize: 14,
          fontFamily: "inherit",
        }),
        menuList: (x) => ({
          ...x,
          padding: 6,
          scrollbarColor: "#ab8850 #fcfaf6",
        }),
        option: (x, s) => ({
          ...x,
          padding: "12px 10px",
          cursor: s.isDisabled ? "default" : "pointer",
          background: s.isSelected
            ? "#795623"
            : s.isFocused
              ? "#f1ebdf"
              : "transparent",
          borderRadius: 7,
          color: s.isDisabled ? "#82796b" : s.isSelected ? "white" : "#302c24",
          overflowWrap: "anywhere",
        }),
      }}
    />
  );
}
