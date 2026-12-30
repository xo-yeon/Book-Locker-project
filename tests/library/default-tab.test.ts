import { expect, test } from "vitest";
import { defaultTab } from "@/lib/library/schema";

test("책이 있는 첫 탭을 연다", () => {
  expect(defaultTab([{ status: "want" }])).toBe("want");
  expect(defaultTab([{ status: "done" }, { status: "reading" }])).toBe("reading");
  expect(defaultTab([{ status: "done" }])).toBe("done");
  expect(defaultTab([])).toBe("reading");
});
