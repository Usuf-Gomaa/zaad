import {
  CalendarDays,
  HeartHandshake,
  Footprints,
  Settings,
  BookOpen,
  Sunrise,
  HandHeart,
  ShieldCheck,
  Clock,
  Moon,
  Landmark,
} from "lucide-react";
import type { ModuleId } from "../app/modules";
const icons = {
  planner: CalendarDays,
  personal_duas: HeartHandshake,
  umrah: Footprints,
  tools: Settings,
  quran: BookOpen,
  adhkar: Sunrise,
  dua: HandHeart,
  ruqyah: ShieldCheck,
  prayer: Clock,
  fasting: Moon,
  hajj: Landmark,
} satisfies Record<ModuleId, typeof BookOpen>;
export function ModuleIcon({ id, size = 26 }: { id: ModuleId; size?: number }) {
  const Icon = icons[id];
  return (
    <Icon
      size={size}
      aria-hidden="true"
      focusable="false"
      data-module-icon={id}
    />
  );
}
