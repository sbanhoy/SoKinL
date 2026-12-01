import React from 'react';
import {AbsoluteFill} from 'remotion';

const TEXT = 'Ưỡn ẹo Đường NHỮNG ỳ Ặ ễ ở Ũ ự Tiết kiệm được gần chín mươi phần trăm 0123456789 $%';
const ROWS: [string, number][] = [
  ['Urbanist', 300], ['Urbanist', 400], ['Urbanist', 700],
  ['Montserrat', 300], ['Montserrat', 400], ['Montserrat', 700],
];

// Font du phong co y dung Courier New (chan, don cach): ky tu nao font chinh thieu se lo ro.
export const TypeSpecimen: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#ffffff', padding: 40, color: '#111'}}>
    {ROWS.map(([fam, wt]) => (
      <div key={fam + wt} style={{marginBottom: 22}}>
        <div style={{fontFamily: 'Courier New, monospace', fontSize: 22, color: '#c03'}}>
          {fam} {wt} (du phong: Courier New)
        </div>
        <div style={{fontFamily: `'${fam}', 'Courier New', monospace`, fontWeight: wt, fontSize: 58, lineHeight: 1.3}}>
          {TEXT}
        </div>
      </div>
    ))}
  </AbsoluteFill>
);
