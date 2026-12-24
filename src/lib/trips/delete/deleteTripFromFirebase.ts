// lib/trips/delete/deleteFirebase.ts
import { getDatabase, ref, remove } from "firebase/database";
import { deleteObject, getStorage, ref as storageRef } from "firebase/storage";

const deleteTripImage = async (uid: string, imageUrl?: string) => {
  if (!imageUrl?.startsWith("https://firebasestorage.googleapis.com/")) return;

  try {
    const imageRef = storageRef(getStorage(), imageUrl);
    if (!imageRef.fullPath.startsWith(`users/${uid}/`)) return;

    await deleteObject(imageRef);
  } catch (error) {
    // The trip itself is already gone, so a leftover file must not fail the deletion
    console.warn("Failed to delete trip image:", error);
  }
};

export const deleteTripFromFirebase = async (
  uid: string,
  tripId: string,
  imageUrl?: string
) => {
  const db = getDatabase();
  const tripRef = ref(db, `users/${uid}/travels/${tripId}`);
  await remove(tripRef);
  await deleteTripImage(uid, imageUrl);
};
