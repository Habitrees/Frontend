import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useReducedMotion,
} from "motion/react";

import type { Habit } from "../services/garden.types";
import { getPlantImages } from "../utils/gardenAssets";

type Props = {
  habit: Habit;
  index: number;
};

export function AnimatedPlant({ habit, index }: Props) {
  const bounceControls = useAnimationControls();
  const reduceMotion = useReducedMotion();

  const stage = habit.growthStage;
  const images = getPlantImages(habit.kind, stage);

  const isSeed = stage === "seed";

  // The brown seed sits off-center in the transparent artwork.
  // Keep the visible seed centered as the transparent image scales.
  const seedOffset = isSeed ? { x: "6%", y: "4%" } : { x: "0%", y: "0%" };

  function handleClick() {
    if (reduceMotion) return;

    void bounceControls.start({
      y: [0, -7, 0],
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    });
  }

  return (
    <motion.button
      type="button"
      aria-label={`تکان دادن گیاه ${habit.name}`}
      title={habit.name}
      onClick={handleClick}
      animate={bounceControls}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      className="relative block h-full w-full shrink-0 cursor-pointer rounded-xl border-0 bg-transparent p-0 leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84465b]"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${habit.id}:${habit.kind}:${stage}`}
          className="relative h-full w-full"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.35,
          }}
        >
          <motion.img
            src={images.full}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute inset-0 block h-full w-full select-none object-contain"
            style={{
              transformOrigin: isSeed ? "44% 70%" : "50% 84%",
              clipPath: isSeed ? undefined : "inset(0 0 20% 0)",
            }}
            initial={{
              rotate: 0,
              ...seedOffset,
              scale: isSeed ? 0.82 : 1,
            }}
            animate={{
              rotate: reduceMotion
                ? 0
                : isSeed
                  ? [0, -3, 0, 3, 0]
                  : [0, -6, 0, 6, 0],
              scale: isSeed ? 0.82 : 1,
              ...seedOffset,
            }}
            transition={{
              duration: 4.4 + index * 0.25,
              repeat: reduceMotion ? 0 : Infinity,
              ease: "easeInOut",
              delay: index * 0.15,
            }}
          />
        </motion.div>
      </AnimatePresence>
    </motion.button>
  );
}
