import { Icon } from "../../components/Icon";
import {
  applicationFor,
  productStyle,
  type ProductKey,
} from "./collection-model";

export function ProductMark({ product }: { product: string }) {
  const style = productStyle[product as ProductKey];
  if (style) {
    return (
      <span
        className="ac-product-mark"
        aria-hidden="true"
        style={{ backgroundColor: style.fill, color: style.color }}
      >
        {style.monogram}
      </span>
    );
  }
  const app = applicationFor(product);
  if (!app) return null;
  return (
    <span
      className="ac-product-mark"
      aria-hidden="true"
      style={{ backgroundColor: "var(--panel-2)" }}
    >
      <Icon
        name={app.icon}
        style={{ fontSize: "14px", color: "var(--text)" }}
      />
    </span>
  );
}
