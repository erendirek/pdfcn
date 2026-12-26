import { writeFile } from "node:fs/promises";

import { renderPdf } from "@formepdf/core";
import { Document, Page, serialize } from "@formepdf/react";

import { PdfGraph } from "@/registry/bases/forme/components/graph/graph";
import { PdfcnThemeProvider } from "@/registry/bases/forme/components/theme-provider";

const data = [
  { label: "Jan", value: 42_000 },
  { label: "Feb", value: -18_000 },
  { label: "Mar", value: 25_000 },
  { label: "Apr", value: -30_000 },
  { label: "May", value: 12_000 },
  { label: "Jun", value: 51_000 },
];

const doc = (
  variant: "bar" | "horizontal-bar" | "line" | "area",
  values = data
) => (
  <Document>
    <Page size="A4">
      <PdfcnThemeProvider>
        <PdfGraph
          variant={variant}
          title={`Net cash flow (${variant})`}
          data={values}
          showValues
          width={480}
          height={260}
        />
      </PdfcnThemeProvider>
    </Page>
  </Document>
);

const main = async () => {
  const out = process.argv[2] ?? ".";
  const positive = data.map((d) => ({ ...d, value: Math.abs(d.value) }));
  for (const variant of ["bar", "horizontal-bar", "line", "area"] as const) {
    for (const [name, values] of [
      ["mixed", data],
      ["positive", positive],
    ] as const) {
      const tree = doc(variant, values);
      const pdf = await renderPdf(JSON.stringify(serialize(tree)));
      await writeFile(`${out}/forme-${variant}-${name}.pdf`, Buffer.from(pdf));
    }
  }
};
main();
