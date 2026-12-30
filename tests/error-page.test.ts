import { expect, test, vi } from "vitest";
import ErrorPage from "@/app/error";

test("다시 시도는 서버에서 다시 받아오는 retry를 부른다", () => {
  const retry = vi.fn();
  const tree = ErrorPage({ retry });
  const button = tree.props.children.find((child: { type: string }) => child.type === "button");
  button.props.onClick();
  expect(retry).toHaveBeenCalled();
});
