import sharp from "sharp";

const SIZES = {
  thumb: 400,
  medium: 1200,
  large: 2400,
} as const;

export type DerivedImages = {
  width: number;
  height: number;
  thumb: Buffer;
  medium: Buffer;
  large: Buffer;
};

export async function createDerivedImages(
  original: Buffer,
): Promise<DerivedImages> {
  const metadata = await sharp(original).metadata();

  const resize = (targetWidth: number) =>
    sharp(original)
      .rotate()
      .resize({ width: targetWidth, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();

  const [thumb, medium, large] = await Promise.all([
    resize(SIZES.thumb),
    resize(SIZES.medium),
    resize(SIZES.large),
  ]);

  return {
    width: metadata.width ?? 0,
    height: metadata.height ?? 0,
    thumb,
    medium,
    large,
  };
}
