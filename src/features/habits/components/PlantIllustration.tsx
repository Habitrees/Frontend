import type { SVGProps } from "react";
import type { HabitPlant } from "../types";

interface PlantIllustrationProps extends SVGProps<SVGSVGElement> {
  type: HabitPlant;
  title?: string;
}

/** Small inline illustrations keep the selected plant consistent in the wizard and habit cards. */
export function PlantIllustration({
  type,
  title,
  ...props
}: PlantIllustrationProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      <ellipse cx="60" cy="108" rx="31" ry="5" fill="#EADDE2" />
      {type === "pothos" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M60 82C58 63 58 42 47 24M60 76C65 58 77 43 83 27M58 68C43 59 32 48 28 35M62 62C76 57 88 49 94 38"
            stroke="#718E7D"
            strokeWidth="3"
          />
          <path d="M48 32C31 30 24 19 28 9C42 8 52 17 48 32Z" fill="#91AA98" />
          <path
            d="M76 39C75 23 85 13 98 15C100 29 91 39 76 39Z"
            fill="#A5BBA9"
          />
          <path
            d="M35 53C20 50 15 39 21 29C35 31 42 41 35 53Z"
            fill="#6E8B79"
          />
          <path
            d="M80 61C81 46 92 39 104 44C103 57 94 65 80 61Z"
            fill="#91AA98"
          />
          <path
            d="M55 58C41 57 35 47 40 37C53 38 60 47 55 58Z"
            fill="#789682"
          />
          <path
            d="M65 49C66 36 76 29 87 34C85 46 77 52 65 49Z"
            fill="#A5BBA9"
          />
          <path d="M43 86L77 86L72 108H48L43 86Z" fill="#D6B3C2" />
          <path d="M41 84H79V89H41V84Z" fill="#B98CA0" />
        </g>
      )}
      {type === "sansevieria" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M60 88C53 61 35 38 37 11C51 25 61 49 62 86Z"
            fill="#718E7D"
          />
          <path d="M60 88C59 56 65 28 79 8C84 34 78 62 65 88Z" fill="#91AA98" />
          <path
            d="M58 88C45 62 19 50 15 27C37 35 54 57 63 87Z"
            fill="#819B89"
          />
          <path
            d="M63 88C68 57 88 39 102 27C101 54 82 76 66 90Z"
            fill="#A5BBA9"
          />
          <path d="M60 88C53 64 49 43 50 20" stroke="#D6C89A" strokeWidth="2" />
          <path d="M62 87C65 57 72 32 79 10" stroke="#D6C89A" strokeWidth="2" />
          <path d="M43 86L77 86L72 108H48L43 86Z" fill="#D6B3C2" />
          <path d="M41 84H79V89H41V84Z" fill="#B98CA0" />
        </g>
      )}
      {type === "orchid" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M59 88C57 63 58 37 58 16" stroke="#718E7D" strokeWidth="3" />
          <path
            d="M59 82C43 68 28 69 22 80C35 89 49 91 59 86Z"
            fill="#718E7D"
          />
          <path
            d="M61 84C73 68 90 69 98 79C87 91 72 93 61 88Z"
            fill="#91AA98"
          />
          <path
            d="M58 44C45 35 43 22 53 16C63 23 65 34 58 44Z"
            fill="#A5BBA9"
          />
          <path d="M59 20C49 13 51 3 61 2C70 9 68 17 59 20Z" fill="#D6B3C2" />
          <path
            d="M59 20C69 10 80 15 77 26C68 31 61 27 59 20Z"
            fill="#E7C6D2"
          />
          <path
            d="M59 20C49 22 43 31 51 38C61 37 64 29 59 20Z"
            fill="#D6B3C2"
          />
          <circle cx="60" cy="21" r="3" fill="#D7B76B" />
          <path
            d="M58 48C72 41 82 46 82 57C72 64 61 59 58 48Z"
            fill="#D6B3C2"
          />
          <path d="M43 86L77 86L72 108H48L43 86Z" fill="#D6B3C2" />
          <path d="M41 84H79V89H41V84Z" fill="#B98CA0" />
        </g>
      )}
    </svg>
  );
}
