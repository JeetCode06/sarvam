import { NIROG_TERMS } from "@fixtures/nirogChhaya";
import { SURAKSHA_TERMS } from "@fixtures/surakshaPlus";
import { Home } from "@/features/home/Home";

export default function HomePage() {
  return <Home demoTerms={{ life: SURAKSHA_TERMS, health: NIROG_TERMS }} />;
}
