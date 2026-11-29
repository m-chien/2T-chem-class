"use client";

import React from "react";

/**
 * ChemText — Bộ hiển thị công thức Hóa học & Toán nhẹ, không tốn dung lượng bundle.
 * Hỗ trợ tự động:
 * - Ký hiệu mũi tên thuận nghịch `<=>` / `⇌`, mũi tên phản ứng `->` / `-->`
 * - Phân số LaTeX `\frac{a}{b}`
 * - Chỉ số dưới `H_2O`, `C_{12}H_{22}O_{11}`, `Fe_2(SO_4)_3`
 * - Công thức Hóa phổ thông dán thẳng từ Word: `H2SO4`, `CH3COOH`, `C2H5OH`, `CO2`, `H2O`, `NH3`, `Fe(OH)3`...
 * - Chỉ số trên / số oxi hóa / ion `Fe^{3+}`, `SO_4^{2-}`, `10^{-5}`, `t^o`
 * - Các ký hiệu phổ biến: `\Delta`, `\alpha`, `\beta`, `<=`, `>=`, `!=`, `+-`
 */
const COMMON_PLAIN_FORMULAS =
  /\b(?:H2O|CO2|SO2|SO3|NO2|N2O|N2O5|P2O5|NH3|CH4|C2H2|C2H4|C2H6|C6H6|O2|O3|H2|N2|Cl2|Br2|I2|F2|H2S|H2SO4|H2SO3|HNO3|H3PO4|H2CO3|Na2O|K2O|Al2O3|Fe2O3|Fe3O4|Cu2O|Na2CO3|NaHCO3|CaCO3|BaSO4|Na2SO4|K2SO4|CuSO4|FeSO4|FeCl2|FeCl3|CuCl2|MgCl2|CaCl2|BaCl2|AlCl3|AgNO3|KMnO4|K2Cr2O7|NH4Cl|NH4NO3|C6H12O6|C12H22O11|CH3OH|C2H5OH|C3H5\(OH\)3|CH3CHO|HCOOH|CH3COOH|CH3COONa|CH3COOC2H5|C2H5NH2|C6H5OH|C6H5NH2|Ca\(OH\)2|Ba\(OH\)2|Mg\(OH\)2|Cu\(OH\)2|Fe\(OH\)2|Fe\(OH\)3|Al\(OH\)3|Fe2\(SO4\)3|Al2\(SO4\)3)\b/g;

function autoSubscriptPlainFormulas(input: string): string {
  return input.replace(COMMON_PLAIN_FORMULAS, (formula) =>
    formula.replace(/(?<=[A-Za-z)])(\d+)/g, "_{$1}"),
  );
}

function preprocessSymbols(input: string): string {
  const withFormulas = autoSubscriptPlainFormulas(input);
  return withFormulas
    .replace(/<=>|<-->/g, " ⇌ ")
    .replace(/-->|->/g, " → ")
    .replace(/\bt\^o\b/g, "t°")
    .replace(/\\Delta\b/g, "Δ")
    .replace(/\\alpha\b/g, "α")
    .replace(/\\beta\b/g, "β")
    .replace(/\\gamma\b/g, "γ")
    .replace(/\\pi\b/g, "π")
    .replace(/\\cdot\b/g, "·")
    .replace(/\\times\b/g, "×")
    .replace(/\\pm\b|\+-/g, "±")
    .replace(/<=/g, "≤")
    .replace(/>=/g, "≥")
    .replace(/!=/g, "≠")
    .replace(/\\uparrow\b/g, "↑")
    .replace(/\\downarrow\b/g, "↓")
    .replace(/\s{2,}/g, " ");
}

function renderChemTokens(raw: string, keyPrefix: string): React.ReactNode[] {
  const text = preprocessSymbols(raw);
  // Match: \frac{num}{den} | ^{...} | _{...} | ^[single/ion] | _[digits or single index letter like _n, _x, _y] | plain chemical subscripts like H2O, CH3COOH, Fe2(SO4)3
  const tokenRegex =
    /\\frac\{([^{}]+)\}\{([^{}]+)\}|\^\{([^{}]+)\}|_\{([^{}]+)\}|\^([0-9]+[+-]?|[+-])|_([0-9]+|[a-zA-Z](?![a-zA-Z]))|((?:[A-Z][a-z]?|\)))([0-9]+)(?=[A-Z().,;\s+\-→⇌]|$)/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[1] !== undefined && match[2] !== undefined) {
      nodes.push(
        <span
          key={`${keyPrefix}-f-${idx}`}
          className="mx-0.5 inline-flex flex-col items-center align-middle text-[0.82em] leading-none"
        >
          <span className="border-b border-current px-1 pb-0.5">
            {renderChemTokens(match[1], `${keyPrefix}-fn-${idx}`)}
          </span>
          <span className="px-1 pt-0.5">
            {renderChemTokens(match[2], `${keyPrefix}-fd-${idx}`)}
          </span>
        </span>,
      );
    } else if (match[3] !== undefined || match[5] !== undefined) {
      const supVal = match[3] ?? match[5];
      nodes.push(
        <sup
          key={`${keyPrefix}-sup-${idx}`}
          className="text-[0.74em] leading-none font-semibold"
        >
          {supVal}
        </sup>,
      );
    } else if (match[4] !== undefined || match[6] !== undefined) {
      const subVal = match[4] ?? match[6];
      nodes.push(
        <sub
          key={`${keyPrefix}-sub-${idx}`}
          className="text-[0.74em] leading-none font-semibold"
        >
          {subVal}
        </sub>,
      );
    } else if (match[7] !== undefined && match[8] !== undefined) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-chem-${idx}`}>
          {match[7]}
          <sub className="text-[0.74em] leading-none font-semibold">
            {match[8]}
          </sub>
        </React.Fragment>,
      );
    }

    lastIndex = tokenRegex.lastIndex;
    idx += 1;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function ChemText({
  text,
  className,
}: {
  text?: string | null;
  className?: string;
}) {
  if (!text) return null;
  // Strip optional $...$ math delimiters so teachers can paste LaTeX directly
  const cleaned = text.replace(/\$([^$]+)\$/g, "$1");
  const lines = cleaned.split("\n");

  return (
    <span className={className}>
      {lines.map((line, lineIdx) => (
        <React.Fragment key={lineIdx}>
          {renderChemTokens(line, `l${lineIdx}`)}
          {lineIdx < lines.length - 1 ? <br /> : null}
        </React.Fragment>
      ))}
    </span>
  );
}
