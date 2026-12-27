import { photography } from "./photography";
import { lightPhotography } from "./light-photography";
import { elementsPhotography } from "./elements-photography";
export const allPhotography = [
  ...photography,
  ...lightPhotography,
  ...elementsPhotography,
] as const;
