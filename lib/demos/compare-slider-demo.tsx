"use client";

import { CompareSlider } from "@/components/interior/compare-slider";

const PHOTO = "/demo/river-valley.jpg";

export function CompareSliderDemo() {
  return (
    <CompareSlider
      label="Compare the original with the edit"
      defaultValue={42}
      beforeLabel="Original"
      afterLabel="Edited"
      className="mx-auto w-full max-w-[400px]"
      before={
        // eslint-disable-next-line @next/next/no-img-element
        <img src={PHOTO} alt="" width={1280} height={800} draggable={false} className="block w-full brightness-105 contrast-[0.85] grayscale" />
      }
      after={
        // eslint-disable-next-line @next/next/no-img-element
        <img src={PHOTO} alt="A fjord between grey cliffs, with people on a rock ledge" width={1280} height={800} draggable={false} className="block w-full" />
      }
    />
  );
}
