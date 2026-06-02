import type { SauceBuySectionProps } from "@/types/sauce";
import AddToCartButton from "@/components/Sauce/Detail/Purchase/AddToCartButton";
import QuantityStepper from "@/common/fields/quantityStepper";
import { useFormatPrice } from "@/hooks/useFormatPrice";

export default function SauceBuySection({ sauce, selected, quantity, setQuantity }: SauceBuySectionProps) {
  const formatPrice = useFormatPrice();
  const increment = () => setQuantity((q) => Math.min(selected.stock ?? 100, q + 1));
  const decrement = () => setQuantity((q) => Math.max(1, q - 1));
  const total = formatPrice(selected.prix * quantity);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          Prix unitaire{" "}
          <span className="font-display text-lg font-semibold tabular-nums text-primary">
            {formatPrice(selected.prix)}
          </span>
        </p>
        <QuantityStepper quantity={quantity} onDecrement={decrement} onIncrement={increment} decreaseAriaLabel="Diminuer la quantité" increaseAriaLabel="Augmenter la quantité"/>
      </div>
      <p className="font-display mt-6 text-2xl font-semibold tabular-nums text-foreground">
        Total : {total}
      </p>
      <div className="mt-6">
        <AddToCartButton sauce={sauce} selected={selected} quantity={quantity} />
      </div>
    </div>
  );
}
