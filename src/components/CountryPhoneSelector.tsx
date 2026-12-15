"use client";
import { useState, useId } from "react";
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumber,
  type Country,
} from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import StyledSelect from "./StyledSelect";
import { useLocale } from "next-intl";
export default function CountryPhoneSelector({
  name,
  defaultCountry = "TH",
  required = false,
  defaultValue = "",
  hasError,
  onChange,
}: {
  name: string;
  defaultCountry?: Country;
  required?: boolean;
  defaultValue?: string;
  hasError?: boolean;
  onChange?: (value: string) => void;
}) {
  const th = useLocale() === "th",
    id = useId();
  const initial = parsePhoneNumber(defaultValue, defaultCountry);
  const [country, setCountry] = useState<Country>(
    initial?.country || defaultCountry,
  );
  const [phone, setPhone] = useState<string>(
    initial?.nationalNumber || defaultValue,
  );
  const names = new Intl.DisplayNames([th ? "th" : "en"], { type: "region" });
  const options = getCountries()
    .map((code) => {
      const Flag = flags[code],
        dial = "+" + getCountryCallingCode(code),
        label = names.of(code) || code;
      const mark = Flag ? (
        <span className="w-5 shrink-0">
          <Flag title={label} />
        </span>
      ) : null;
      return {
        value: code,
        label: label + " " + code + " " + dial,
        content: (
          <span className="flex items-center gap-1">
            {mark}
            {dial}
          </span>
        ),
        menu: (
          <span className="flex items-center gap-2">
            {mark}
            {label} {dial}
          </span>
        ),
      };
    })
    .sort((a, b) => a.label.localeCompare(b.label, th ? "th" : "en"));
  const valid = (n: string, c: Country) => {
    const parsed = parsePhoneNumber(n, c);
    return parsed?.isValid() &&
      parsed.countryCallingCode === getCountryCallingCode(c)
      ? parsed.number
      : "";
  };
  function update(n: string, c: Country) {
    const parsed = n.trim().startsWith("+") ? parsePhoneNumber(n) : undefined;
    const selected = parsed?.country || c;
    const local = parsed?.country ? parsed.nationalNumber : n;
    setCountry(selected);
    setPhone(local);
    onChange?.(valid(local, selected));
  }
  const number = valid(phone, country),
    invalid = !!phone && !number;
  return (
    <div>
      <div className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] gap-1">
        <StyledSelect
          label={th ? "รหัสประเทศ" : "Country calling code"}
          options={options}
          value={country}
          onChange={(value) => update(phone, value as Country)}
          searchable
        />
        <input
          type="tel"
          autoComplete="tel"
          aria-label={th ? "เบอร์โทรศัพท์" : "Phone number"}
          aria-invalid={invalid || hasError}
          aria-describedby={id}
          required={required}
          value={phone}
          onChange={(e) => update(e.target.value, country)}
          className="min-w-0 w-full border border-cream p-2 bg-white"
          ref={(el) => {
            el?.setCustomValidity(
              invalid
                ? th
                  ? "ตรวจสอบเบอร์โทรศัพท์"
                  : "Check your phone number"
                : "",
            );
          }}
        />
        <input type="hidden" name={name} value={number} />
      </div>
      <span id={id} className="text-xs text-red-800">
        {invalid &&
          (th
            ? "กรุณาตรวจสอบเบอร์โทรศัพท์"
            : "Check the country code and phone number")}
      </span>
    </div>
  );
}
