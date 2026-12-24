const MAX_IMAGE_SIZE_MB = 10;

// Keep in sync with isValidImage() in firebase/storage.rules
export const getImageError = (file: Pick<File, "size" | "type">): string | null => {
  if (!file.type.startsWith("image/") || file.type.startsWith("image/svg")) {
    return "Choose an image file, e.g. JPG, PNG or WebP";
  }

  if (file.size >= MAX_IMAGE_SIZE_MB * 1024 * 1024) {
    return `Image must be smaller than ${MAX_IMAGE_SIZE_MB} MB`;
  }

  return null;
};
