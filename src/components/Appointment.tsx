"use client";
import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { th as thai, enUS } from "react-day-picker/locale";
import "react-day-picker/style.css";
import { format, parseISO, addDays } from "date-fns";
import StyledSelect from "./StyledSelect";

export default function Appointment({
  date,
  time,
  update,
  th,
}: {
  date: string;
  time: string;
  update: (data: { time?: string; date?: string }) => void;
  th: boolean;
}) {
  const [today] = useState(() =>
    parseISO(
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Bangkok",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date()),
    ),
  );
  const first = addDays(today, 1),
    last = addDays(today, 14);
  const [hour, setHour] = useState(time.split(":")[0]);
  const [minute, setMinute] = useState(time.split(":")[1] || "");
  const hours = Array.from({ length: 11 }, (_, i) => ({
    label: String(10 + i),
    value: String(10 + i),
  }));
  return (
    <div className="appointment">
      <h4>{th ? "เลือกวันเข้ารับบริการ" : "Choose a date"}</h4>
      <DayPicker
        mode="single"
        required
        locale={th ? thai : enUS}
        today={today}
        selected={date ? parseISO(date) : undefined}
        defaultMonth={date ? parseISO(date) : first}
        startMonth={first}
        endMonth={last}
        disabled={[{ before: first }, { after: last }]}
        onSelect={(day) => update({ date: format(day, "yyyy-MM-dd") })}
      />
      <h4>{th ? "เวลาในภูเก็ต" : "Phuket time"} (UTC+7)</h4>
      <div className="grid grid-cols-2 gap-2 mt-2 mb-4">
        <StyledSelect
          label={th ? "ชั่วโมง" : "Hour"}
          value={hour}
          placeholder="HH"
          options={hours}
          onChange={(h) => {
            setHour(h);
            update({ time: minute ? h + ":" + minute : "" });
          }}
        />
        <StyledSelect
          label={th ? "นาที" : "Minute"}
          value={minute}
          placeholder="MM"
          options={[{ value: "00", label: "00" }]}
          onChange={(m) => {
            setMinute(m);
            update({ time: hour ? hour + ":" + m : "" });
          }}
        />
      </div>
    </div>
  );
}
