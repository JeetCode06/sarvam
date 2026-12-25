import { SURAKSHA_TERMS } from "@fixtures/surakshaPlus";
import { PitchDemo } from "@/features/pitch/PitchDemo";

export default function HomePage() {
  return <PitchDemo example={SURAKSHA_TERMS} />;
}
