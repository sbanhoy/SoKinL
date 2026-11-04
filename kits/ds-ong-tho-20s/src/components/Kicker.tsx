import React from "react";
import { C, F } from "../theme";

export const Kicker: React.FC<{
  children: React.ReactNode;
  color?: string;
  lineColor?: string;
  align?: "left" | "center";
  style?: React.CSSProperties;
}> = ({ children, color = C.gold, lineColor, align = "left", style }) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 18,
        justifyContent: align === "center" ? "center" : "flex-start",
        fontFamily: F.sans,
        ...style,
      }}
    >
      <span
        style={{
          width: 46,
          height: 2,
          background: lineColor ?? color,
          display: "inline-block",
          opacity: 0.8,
        }}
      />
      <span
        style={{
          color,
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: 6,
          textTransform: "uppercase",
          whiteSpace: "nowrap",
        }}
      >
        {children}
      </span>
      {align === "center" ? (
        <span
          style={{
            width: 46,
            height: 2,
            background: lineColor ?? color,
            display: "inline-block",
            opacity: 0.8,
          }}
        />
      ) : null}
    </div>
  );
};
