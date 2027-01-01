"use client";
import { useEffect, useRef } from "react";
import { shiftContent } from "./shift-content";
import { initShiftPage, type ShiftProduct } from "./shift-behavior.js";
import "./shift-page.css";

export default function Uurchlult2027({ onCheckout }: { onCheckout?: (product: ShiftProduct) => void }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current) return;
    return initShiftPage(root.current, "/uurchlult-2027/", { onCheckout });
  }, [onCheckout]);
  return <div ref={root} className="s27" data-react-page="true" dangerouslySetInnerHTML={{ __html: shiftContent }} />;
}
