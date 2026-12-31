import { Redirect } from "expo-router";

import { LoadingState } from "@/components/homestock/states";
import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";

/** Sends each person where they belong. An account without a household is a normal case, not an error. */
export default function Index() {
  const { ready, user, household } = useHomeStock();
  if (!ready) return <LoadingState />;
  if (!user) return <Redirect href="/bienvenida" />;
  return <Redirect href={household ? "/inicio" : "/empezar"} />;
}
