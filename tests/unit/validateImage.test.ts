import { getImageError } from "@/utils/form/validateImage";

const MB = 1024 * 1024;

describe("getImageError", () => {
  test("accepts an image below the limit", () => {
    expect(getImageError({ type: "image/jpeg", size: 10 * MB - 1 })).toBeNull();
  });

  test("rejects an image at the limit", () => {
    expect(getImageError({ type: "image/jpeg", size: 10 * MB })).toMatch(/10 MB/);
  });

  test.each(["application/pdf", "image/svg+xml", ""])("rejects type '%s'", (type) => {
    expect(getImageError({ type, size: MB })).toMatch(/image file/);
  });
});
