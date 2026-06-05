import type { ReactNode } from "react";
import { useFormatPrice } from "@/hooks/useFormatPrice";

export type CheckoutTotalSectionProps = {
  amount: number;
  label?: string;
  detail?: ReactNode;
};

export default function CheckoutTotalSection({ amount, label = "Total", detail }: CheckoutTotalSectionProps) {
  const formatPrice = useFormatPrice();
  return (
    <div className="mt-8 flex flex-col items-end gap-2 border-t border-border pt-6">
      <p className="text-body font-semibold text-foreground">
        {label} <span className="tabular-nums">{formatPrice(amount)}</span>
      </p>
      {detail ? <div className="text-caption max-w-md text-right text-muted">{detail}</div> : null}
    </div>
  );
}
