import { useQuery } from "@tanstack/react-query";
import { classesQueryOptions } from "@/features/classes/queries";
export const useClasses = () => useQuery(classesQueryOptions());
