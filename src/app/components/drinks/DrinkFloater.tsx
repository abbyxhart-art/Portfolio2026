import MiniInteractionMangoCoconut from "./MiniInteractionMangoCoconut";
import MiniInteractionMatchaCream from "./MiniInteractionMatchaCream";
import MiniInteractionLycheeRose from "./MiniInteractionLycheeRose";
import MiniInteractionBlackSesame from "./MiniInteractionBlackSesame";
import { useDrink } from "../../context/DrinkContext";

export default function DrinkFloater() {
  const { selectedDrink } = useDrink();

  // Hidden until the user picks a drink on the About page
  if (!selectedDrink) return null;

  const drinkType = selectedDrink;

  return (
    <div className="hidden md:flex fixed bottom-[16px] right-[24px] z-50 flex-col items-end gap-[8px] animate-[fadeIn_0.4s_ease-out]">
      <div style={{ transform: "scale(0.8)", transformOrigin: "bottom right" }}>
        {drinkType === 'mango' && <MiniInteractionMangoCoconut />}
        {drinkType === 'matcha' && <MiniInteractionMatchaCream />}
        {drinkType === 'lychee' && <MiniInteractionLycheeRose />}
        {drinkType === 'sesame' && <MiniInteractionBlackSesame />}
      </div>
    </div>
  );
}