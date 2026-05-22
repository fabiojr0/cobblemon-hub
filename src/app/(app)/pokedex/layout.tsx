import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pokédex",
  description:
    "Catálogo Cobblemon com stats, evolução e regras de spawn por Pokémon.",
};

export default function PokedexLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
