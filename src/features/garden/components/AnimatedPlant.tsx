// import {
//   AnimatePresence,
//   motion,
//   useAnimationControls,
//   useReducedMotion,
// } from "motion/react";
// import type { Habit } from "../services/garden.types";
// import { getPlantImages } from "../utils/gardenAssets";
// import { getGrowthStage } from "../utils/growthStage";

// type Props = {
//   habit: Habit;
//   index: number;
// };

// const imageClass =
//   "pointer-events-none absolute inset-0 block h-full w-full select-none object-contain";

// export function AnimatedPlant({ habit, index }: Props) {
//   const bounceControls = useAnimationControls();
//   const reduceMotion = useReducedMotion();
//   const stage = getGrowthStage(habit.progress);
//   const images = getPlantImages(habit.kind, stage);

//   function handleClick() {
//     if (reduceMotion) return;
//     void bounceControls.start({
//       y: [0, -7, 0],
//       transition: { duration: 0.5, ease: "easeOut" },
//     });
//   }

//   return (
//     <motion.button
//       type="button"
//       aria-label={`تکان دادن گیاه ${habit.name}`}
//       title={habit.name}
//       onClick={handleClick}
//       animate={bounceControls}
//       whileTap={reduceMotion ? undefined : { scale: 0.97 }}
//       className="relative block h-[140px] w-[140px] shrink-0 cursor-pointer rounded-xl border-0 bg-transparent p-0 leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84465b] max-[700px]:h-[92px] max-[700px]:w-[92px]"
//     >
//       <AnimatePresence mode="wait" >
//         <motion.div
//           key={`${habit.id}:${habit.kind}:${stage}`}
//           className="relative h-full w-full"
//           initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
//           animate={{ opacity: 1, scale: 1 }}
//           exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
//           transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeInOut" }}
//         >
//           {stage === "seed" ? (
//             // Seeds have no separate leaves. A nearly imperceptible floating motion is enough.
//             <motion.img
//               src={images.full}
//               alt=""
//               aria-hidden="true"
//               draggable={false}
//               className={imageClass}
//               animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
//               transition={
//                 reduceMotion
//                   ? undefined
//                   : { duration: 3.8 + index * 0.2, repeat: Infinity, ease: "easeInOut" }
//               }
//             />
//           ) : (
//             <>
//               {/* Dirt and the central stems stay perfectly still. */}
//               <img
//                 src={images.base}
//                 alt=""
//                 aria-hidden="true"
//                 draggable={false}
//                 className={imageClass}
//               />

//               {/* A separately cut foliage layer gently sways. */}
//               {images.leaves && (
//                 <motion.img
//                   src={images.leaves}
//                   alt=""
//                   aria-hidden="true"
//                   draggable={false}
//                   className={`${imageClass} origin-[50%_84%]`}
//                   animate={reduceMotion ? undefined : { rotate: [-8, 8, -8] }}
//                   transition={
//                     reduceMotion
//                       ? undefined
//                       : {
//                           duration: 3.4 + index * 0.32,
//                           delay: index * 0.15,
//                           repeat: Infinity,
//                           ease: "easeInOut",
//                         }
//                   }
//                 />
//               )}

//               {/* Buds/flowers move independently of the main stems. */}
//               {images.blossoms && (
//                 <motion.img
//                   src={images.blossoms}
//                   alt=""
//                   aria-hidden="true"
//                   draggable={false}
//                   className={`${imageClass} origin-[50%_62%]`}
//                   animate={
//                     reduceMotion
//                       ? undefined
//                       : { rotate: [6, -6, 6], y: [0, -2, 0] }
//                   }
//                   transition={
//                     reduceMotion
//                       ? undefined
//                       : {
//                           duration: 3.0 + index * 0.27,
//                           delay: index * 0.18,
//                           repeat: Infinity,
//                           ease: "easeInOut",
//                         }
//                   }
//                 />
//               )}
//             </>
//           )}
//         </motion.div>
//       </AnimatePresence>
//     </motion.button>
//   );
// }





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

  const stage = habit.growthStage;;
  const images = getPlantImages(habit.kind, stage);

  const isSeed = stage === "seed";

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
      className="relative block h-[140px] w-[140px] shrink-0 cursor-pointer rounded-xl border-0 bg-transparent p-0 leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84465b] max-[700px]:h-[92px] max-[700px]:w-[92px]"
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
            transformOrigin: isSeed ? "50% 85%" : "50% 84%",
            clipPath: isSeed
              ? undefined
              : "inset(0 0 20% 0)",
          }}

            initial={{
              rotate: 0,
              y: isSeed ? 10 : 0,
              scale: isSeed ? 0.82 : 1,
            }}
            // animate={
            //   reduceMotion
            //     ? { rotate: 0, y: 0 }
            //     : isSeed
            //       ? { rotate: [0, -3, 0, 3, 0] }
            //       : { rotate: [0, -6, 0, 6, 0] }
            // }
            animate={
            reduceMotion
              ? {
                  rotate: 0,
                  y: isSeed ? 10 : 0,
                  scale: isSeed ? 0.82 : 1,
                }
              : isSeed
                ? {
                    rotate: [0, -3, 0, 3, 0],
                    scale: 0.82,
                    y: 15,
                  }
                : {
                    rotate: [0, -6, 0, 6, 0],
                    scale: 1,
                    y: 0,
                  }
          }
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
