import React from "react";

export function RiyalSign({ style }: { style?: React.CSSProperties }) {
  return (
    <span className="saudi-riyal-sign" style={style}>
      {"\u20C1"}
    </span>
  );
}

export function fmtSARStr(amount: number, ar: boolean): string {
  const fmt = ar
    ? new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 }).format(amount)
    : new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
  return `${fmt} \u20C1`;
}
