import { remove } from "firebase/database";
import { deleteObject } from "firebase/storage";

import { deleteTripFromFirebase } from "@/lib/trips/delete/deleteTripFromFirebase";

jest.mock("firebase/database", () => ({
  getDatabase: jest.fn(),
  ref: jest.fn((_db, path) => path),
  remove: jest.fn(),
}));

jest.mock("firebase/storage", () => ({
  getStorage: jest.fn(),
  ref: jest.fn((_storage, url: string) => ({
    fullPath: decodeURIComponent(new URL(url).pathname.split("/o/")[1]),
  })),
  deleteObject: jest.fn(),
}));

const imageUrl = (uid: string) =>
  `https://firebasestorage.googleapis.com/v0/b/bucket/o/users%2F${uid}%2Fimages%2Fa.jpg?alt=media&token=t`;

describe("deleteTripFromFirebase", () => {
  beforeEach(() => jest.clearAllMocks());

  test("removes the trip and its image", async () => {
    await deleteTripFromFirebase("me", "1", imageUrl("me"));

    expect(remove).toHaveBeenCalledWith("users/me/travels/1");
    expect(deleteObject).toHaveBeenCalledWith({ fullPath: "users/me/images/a.jpg" });
  });

  test.each([undefined, "", "data:image/png;base64,AA", imageUrl("other")])(
    "does not touch storage for %s",
    async (url) => {
      await deleteTripFromFirebase("me", "1", url);

      expect(remove).toHaveBeenCalledTimes(1);
      expect(deleteObject).not.toHaveBeenCalled();
    }
  );

  test("keeps the image if the trip was not removed", async () => {
    jest.mocked(remove).mockRejectedValueOnce(new Error("denied"));

    await expect(deleteTripFromFirebase("me", "1", imageUrl("me"))).rejects.toThrow("denied");
    expect(deleteObject).not.toHaveBeenCalled();
  });

  test("does not fail when the image cannot be deleted", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    jest.mocked(deleteObject).mockRejectedValueOnce(new Error("not found"));

    await expect(deleteTripFromFirebase("me", "1", imageUrl("me"))).resolves.toBeUndefined();
    warn.mockRestore();
  });
});
