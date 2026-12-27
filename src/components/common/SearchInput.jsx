import React from "react";

export default function SearchInput({
  id,
  value,
  onChange,
  placeholder = "Search...",
  className = "",
}) {
  return (
    <input
      type="text"
      id={id}
      className={`f1-minimal-search ${className}`.trim()}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
    />
  );
}
