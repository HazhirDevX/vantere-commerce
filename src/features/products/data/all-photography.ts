import { passionsPhotography } from "./passions-photography";
import { photography } from "./photography";
import { lightPhotography } from "./light-photography";
import { elementsPhotography } from "./elements-photography";
export const allPhotography = [
  ...photography,
  ...lightPhotography,
  ...elementsPhotography,
  ...passionsPhotography,
] as const;
