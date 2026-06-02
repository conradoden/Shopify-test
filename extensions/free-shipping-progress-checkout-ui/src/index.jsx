import {
  reactExtension,
  Banner,
  BlockStack,
  Text,
  useSubtotalAmount
} from "@shopify/ui-extensions-react/checkout";
import { calculateRemaining, hasUnlockedFreeShipping, FREE_SHIPPING_THRESHOLD } from "./helpers/progress";
import { formatCurrency } from "./helpers/money";

export default reactExtension("purchase.checkout.block.render", () => <Extension />);

function Extension() {
  const subtotal = useSubtotalAmount();
  const subtotalAmount = Number(subtotal?.amount || 0);
  const currencyCode = subtotal?.currencyCode || "USD";
  const remaining = calculateRemaining(subtotalAmount, FREE_SHIPPING_THRESHOLD);
  const unlocked = hasUnlockedFreeShipping(subtotalAmount, FREE_SHIPPING_THRESHOLD);

  return (
    <BlockStack spacing="tight">
      <Banner status={unlocked ? "success" : "info"}>
        {unlocked ? (
          <Text>You&apos;ve unlocked free shipping!</Text>
        ) : (
          <Text>
            Add {formatCurrency(remaining, currencyCode)} more to get free shipping
          </Text>
        )}
      </Banner>
    </BlockStack>
  );
}
