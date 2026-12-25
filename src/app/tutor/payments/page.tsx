"use client";

import { usePageHeader } from "@/context/HeaderContext";
import { TutorPayments } from "@/components/payments/TutorPayments";

export default function TutorPaymentsPage() {
  usePageHeader("Оплати");
  return <TutorPayments />;
}
