import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PC",
  description: "Sua caixa de Pokémon capturados no Cobblemon.",
};

export default function PcLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
