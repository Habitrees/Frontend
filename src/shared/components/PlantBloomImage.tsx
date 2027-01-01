import type { ImgHTMLAttributes } from "react";

export type SupportedPlant = "pothos" | "sansevieria" | "orchid" | "daisy" | "bluebell" | "lavender";

const bloomFolderByPlant: Record<SupportedPlant, string> = {
  pothos: "daisy",
  sansevieria: "bluebell",
  orchid: "lavender",
  daisy: "daisy",
  bluebell: "bluebell",
  lavender: "lavender",
};

/**
 * The create flows use the final garden artwork so the selected flower looks
 * the same in both forms and in the garden preview.
 */
export function PlantBloomImage({
  plant,
  alt = "",
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & { plant: SupportedPlant }) {
  const flower = bloomFolderByPlant[plant];
  return (
    <img
      {...props}
      src={`/assets/garden/plants/${flower}/bloom/full.png`}
      alt={alt}
    />
  );
}

