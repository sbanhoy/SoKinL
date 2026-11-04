import React from "react";
import { Img, staticFile } from "remotion";
import { C } from "../theme";

export const Can: React.FC<{
  height?: number;
  rotate?: number;
  scale?: number;
  x?: number;
  y?: number;
  shadow?: boolean;
  style?: React.CSSProperties;
}> = ({ height = 900, rotate = 0, scale = 1, x = 0, y = 0, shadow = true, style }) => {
  return (
    <Img
      src={staticFile("images/can.png")}
      style={{
        height,
        width: "auto",
        transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`,
        filter: shadow
          ? `drop-shadow(0 50px 45px rgba(0,0,0,0.55)) drop-shadow(0 10px 12px rgba(0,0,0,0.35)) saturate(1.06) contrast(1.03)`
          : `saturate(1.06) contrast(1.03)`,
        ...style,
      }}
    />
  );
};

export const CanTop: React.FC<{
  height?: number;
  rotate?: number;
  scale?: number;
  style?: React.CSSProperties;
}> = ({ height = 1050, rotate = 0, scale = 1, style }) => {
  return (
    <Img
      src={staticFile("images/can-top.png")}
      style={{
        height,
        width: "auto",
        transform: `rotate(${rotate}deg) scale(${scale})`,
        filter: `drop-shadow(0 50px 50px rgba(0,0,0,0.6)) saturate(1.08) contrast(1.04)`,
        ...style,
      }}
    />
  );
};

export const CanShadow: React.FC<{ width?: number; opacity?: number }> = ({
  width = 560,
  opacity = 0.55,
}) => (
  <div
    style={{
      width,
      height: 55,
      borderRadius: "50%",
      background: `radial-gradient(ellipse, rgba(0,0,0,${opacity}) 0%, rgba(0,0,0,0) 70%)`,
      filter: "blur(6px)",
      position: "absolute",
      left: "50%",
      transform: "translateX(-50%)",
    }}
  />
);
