import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Price Alerts",
  description: "Review, update, and remove your saved board game price alerts.",
};

export default function AlertsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
