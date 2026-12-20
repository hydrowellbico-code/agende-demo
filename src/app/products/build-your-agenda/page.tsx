import type { Metadata } from "next";
import BuildYourAgenda from "@/components/BuildYourAgenda";

export const metadata: Metadata = { title: "Build Your Agenda" };

export default function BuildYourAgendaPage() {
  return <BuildYourAgenda />;
}
