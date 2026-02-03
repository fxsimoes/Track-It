import { Heart, Dumbbell, Brain, Home, Star, Sparkles, Zap, Sun, Moon, Coffee, Book, Music, Palette, Target, Award, Flag, Flame, Clock, Users, Smile, type LucideIcon } from "lucide-react-native";

export const ICON_MAP: Record<string, LucideIcon> = {
  heart: Heart,
  dumbbell: Dumbbell,
  brain: Brain,
  home: Home,
  star: Star,
  sparkles: Sparkles,
  zap: Zap,
  sun: Sun,
  moon: Moon,
  coffee: Coffee,
  book: Book,
  music: Music,
  palette: Palette,
  target: Target,
  award: Award,
  flag: Flag,
  flame: Flame,
  clock: Clock,
  users: Users,
  smile: Smile,
};

export const ICON_LIST = Object.keys(ICON_MAP);
