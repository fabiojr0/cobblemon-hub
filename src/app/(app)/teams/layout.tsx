import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Times",
  description: "Editor de party + análise de cobertura defensiva.",
};

export default function TeamsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
