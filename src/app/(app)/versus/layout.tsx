import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Versus",
  description:
    "Calcule eficácia defensiva para qualquer combinação de tipos ou Pokémon.",
};

export default function VersusLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
