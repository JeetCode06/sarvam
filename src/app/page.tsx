import { SURAKSHA_TERMS } from "@fixtures/surakshaPlus";
import { Home } from "@/features/home/Home";

export default function HomePage() {
  return <Home demoTerms={SURAKSHA_TERMS} />;
}
