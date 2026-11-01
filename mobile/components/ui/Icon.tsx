import React from "react";
import {
  type StyleProp,
  type ViewStyle,
  TouchableOpacity,
  View,
} from "react-native";
// Lucide icons – only those used in the app (no barrel import)
import ArrowLeft from "lucide-react-native/dist/esm/icons/arrow-left";
import ArrowLeftRight from "lucide-react-native/dist/esm/icons/arrow-left-right";
import ArrowRight from "lucide-react-native/dist/esm/icons/arrow-right";
import ArrowUp from "lucide-react-native/dist/esm/icons/arrow-up";
import Banknote from "lucide-react-native/dist/esm/icons/banknote";
import BanknoteArrowDown from "lucide-react-native/dist/esm/icons/banknote-arrow-down";
import Barcode from "lucide-react-native/dist/esm/icons/barcode";
import Bell from "lucide-react-native/dist/esm/icons/bell";
import Bike from "lucide-react-native/dist/esm/icons/bike";
import Book from "lucide-react-native/dist/esm/icons/book";
import Bookmark from "lucide-react-native/dist/esm/icons/bookmark";
import Briefcase from "lucide-react-native/dist/esm/icons/briefcase";
import Calendar from "lucide-react-native/dist/esm/icons/calendar";
import Camera from "lucide-react-native/dist/esm/icons/camera";
import Car from "lucide-react-native/dist/esm/icons/car";
import ChartBar from "lucide-react-native/dist/esm/icons/chart-bar";
import ChartPie from "lucide-react-native/dist/esm/icons/chart-pie";
import Check from "lucide-react-native/dist/esm/icons/check";
import ChevronDown from "lucide-react-native/dist/esm/icons/chevron-down";
import ChevronLeft from "lucide-react-native/dist/esm/icons/chevron-left";
import ChevronRight from "lucide-react-native/dist/esm/icons/chevron-right";
import ChevronUp from "lucide-react-native/dist/esm/icons/chevron-up";
import Circle from "lucide-react-native/dist/esm/icons/circle";
import AlertCircle from "lucide-react-native/dist/esm/icons/circle-alert";
import CircleCheck from "lucide-react-native/dist/esm/icons/circle-check";
import CirclePlus from "lucide-react-native/dist/esm/icons/circle-plus";
import CircleQuestionMark from "lucide-react-native/dist/esm/icons/circle-question-mark";
import CircleX from "lucide-react-native/dist/esm/icons/circle-x";
import Clock from "lucide-react-native/dist/esm/icons/clock";
import Cloud from "lucide-react-native/dist/esm/icons/cloud";
import CloudCheck from "lucide-react-native/dist/esm/icons/cloud-check";
import CloudOff from "lucide-react-native/dist/esm/icons/cloud-off";
import Code from "lucide-react-native/dist/esm/icons/code";
import Coffee from "lucide-react-native/dist/esm/icons/coffee";
import Cog from "lucide-react-native/dist/esm/icons/cog";
import Command from "lucide-react-native/dist/esm/icons/command";
import Copy from "lucide-react-native/dist/esm/icons/copy";
import CreditCard from "lucide-react-native/dist/esm/icons/credit-card";
import Database from "lucide-react-native/dist/esm/icons/database";
import Download from "lucide-react-native/dist/esm/icons/download";
import Droplet from "lucide-react-native/dist/esm/icons/droplet";
import Dumbbell from "lucide-react-native/dist/esm/icons/dumbbell";
import Ellipsis from "lucide-react-native/dist/esm/icons/ellipsis";
import ExternalLink from "lucide-react-native/dist/esm/icons/external-link";
import FileText from "lucide-react-native/dist/esm/icons/file-text";
import Flag from "lucide-react-native/dist/esm/icons/flag";
import Flame from "lucide-react-native/dist/esm/icons/flame";
import Folder from "lucide-react-native/dist/esm/icons/folder";
import Footprints from "lucide-react-native/dist/esm/icons/footprints";
import Gauge from "lucide-react-native/dist/esm/icons/gauge";
import Gem from "lucide-react-native/dist/esm/icons/gem";
import Gift from "lucide-react-native/dist/esm/icons/gift";
import Globe from "lucide-react-native/dist/esm/icons/globe";
import GraduationCap from "lucide-react-native/dist/esm/icons/graduation-cap";
import HatGlasses from "lucide-react-native/dist/esm/icons/hat-glasses";
import Heart from "lucide-react-native/dist/esm/icons/heart";
import Hourglass from "lucide-react-native/dist/esm/icons/hourglass";
import House from "lucide-react-native/dist/esm/icons/house";
import ImageIcon from "lucide-react-native/dist/esm/icons/image";
import Inbox from "lucide-react-native/dist/esm/icons/inbox";
import Info from "lucide-react-native/dist/esm/icons/info";
import Key from "lucide-react-native/dist/esm/icons/key";
import Languages from "lucide-react-native/dist/esm/icons/languages";
import Laptop from "lucide-react-native/dist/esm/icons/laptop";
import LayoutGrid from "lucide-react-native/dist/esm/icons/layout-grid";
import Library from "lucide-react-native/dist/esm/icons/library";
import Lightbulb from "lucide-react-native/dist/esm/icons/lightbulb";
import LinkIcon from "lucide-react-native/dist/esm/icons/link";
import ListChecks from "lucide-react-native/dist/esm/icons/list-checks";
import ListFilter from "lucide-react-native/dist/esm/icons/list-filter";
import Mail from "lucide-react-native/dist/esm/icons/mail";
import MapPin from "lucide-react-native/dist/esm/icons/map-pin";
import Menu from "lucide-react-native/dist/esm/icons/menu";
import MessageCircle from "lucide-react-native/dist/esm/icons/message-circle";
import MessageCircleHeart from "lucide-react-native/dist/esm/icons/message-circle-heart";
import Mic from "lucide-react-native/dist/esm/icons/mic";
import MicOff from "lucide-react-native/dist/esm/icons/mic-off";
import Minus from "lucide-react-native/dist/esm/icons/minus";
import Moon from "lucide-react-native/dist/esm/icons/moon";
import Music from "lucide-react-native/dist/esm/icons/music";
import Newspaper from "lucide-react-native/dist/esm/icons/newspaper";
import Paperclip from "lucide-react-native/dist/esm/icons/paperclip";
import Pencil from "lucide-react-native/dist/esm/icons/pencil";
import Phone from "lucide-react-native/dist/esm/icons/phone";
import Play from "lucide-react-native/dist/esm/icons/play";
import Plus from "lucide-react-native/dist/esm/icons/plus";
import Printer from "lucide-react-native/dist/esm/icons/printer";
import ReceiptText from "lucide-react-native/dist/esm/icons/receipt-text";
import RefreshCw from "lucide-react-native/dist/esm/icons/refresh-cw";
import Repeat from "lucide-react-native/dist/esm/icons/repeat";
import Rocket from "lucide-react-native/dist/esm/icons/rocket";
import Search from "lucide-react-native/dist/esm/icons/search";
import Send from "lucide-react-native/dist/esm/icons/send";
import Settings from "lucide-react-native/dist/esm/icons/settings";
import Share2 from "lucide-react-native/dist/esm/icons/share-2";
import ShieldCheck from "lucide-react-native/dist/esm/icons/shield-check";
import Shirt from "lucide-react-native/dist/esm/icons/shirt";
import ShoppingCart from "lucide-react-native/dist/esm/icons/shopping-cart";
import Shuffle from "lucide-react-native/dist/esm/icons/shuffle";
import SlidersHorizontal from "lucide-react-native/dist/esm/icons/sliders-horizontal";
import Sparkles from "lucide-react-native/dist/esm/icons/sparkles";
import Square from "lucide-react-native/dist/esm/icons/square";
import SquarePen from "lucide-react-native/dist/esm/icons/square-pen";
import Star from "lucide-react-native/dist/esm/icons/star";
import Stethoscope from "lucide-react-native/dist/esm/icons/stethoscope";
import Sun from "lucide-react-native/dist/esm/icons/sun";
import Tag from "lucide-react-native/dist/esm/icons/tag";
import Trash2 from "lucide-react-native/dist/esm/icons/trash-2";
import Trophy from "lucide-react-native/dist/esm/icons/trophy";
import Undo from "lucide-react-native/dist/esm/icons/undo";
import User from "lucide-react-native/dist/esm/icons/user";
import Users from "lucide-react-native/dist/esm/icons/users";
import Utensils from "lucide-react-native/dist/esm/icons/utensils";
import Vibrate from "lucide-react-native/dist/esm/icons/vibrate";
import Video from "lucide-react-native/dist/esm/icons/video";
import Wallet from "lucide-react-native/dist/esm/icons/wallet";
import Wifi from "lucide-react-native/dist/esm/icons/wifi";
import Wrench from "lucide-react-native/dist/esm/icons/wrench";
import X from "lucide-react-native/dist/esm/icons/x";
import Zap from "lucide-react-native/dist/esm/icons/zap";

const ICON_MAP = {
  "message-circle-heart": MessageCircleHeart,
  square: Square,
  "receipt-text": ReceiptText,
  copy: Copy,
  vibrate: Vibrate,
  gem: Gem,
  menu: Menu,
  mic: Mic,
  "mic-off": MicOff,
  languages: Languages,
  library: Library,
  "shield-check": ShieldCheck,
  "alert-circle-outline": AlertCircle,
  "sliders-horizontal": SlidersHorizontal,
  "graduation-cap": GraduationCap,
  // Close / dismiss
  "hat-glasses": HatGlasses,
  close: X,
  "close-circle": CircleX,
  x: X,
  // Search
  search: Search,
  "search-outline": Search,
  // Chevrons
  "chevron-down": ChevronDown,
  "chevron-up": ChevronUp,
  "chevron-forward": ChevronRight,
  "chevron-back": ChevronLeft,
  "chevron-right": ChevronRight,
  "chevron-left": ChevronLeft,
  // Check / success
  checkmark: Check,
  check: Check,
  "checkmark-circle": CircleCheck,
  "checkmark-outline": Check,
  "checkmark-circle-outline": CircleCheck,
  "circle-check": CircleCheck,
  // Add / plus
  add: Plus,
  "add-circle": CirclePlus,
  "add-circle-outline": CirclePlus,
  plus: Plus,
  // Calendar / time
  calendar: Calendar,
  "calendar-outline": Calendar,
  "time-outline": Clock,
  clock: Clock,
  // Attach / file
  attach: Paperclip,
  "attach-file": Paperclip,
  document: FileText,
  "file-text": FileText,
  images: ImageIcon,
  image: ImageIcon,
  "image-outline": ImageIcon,
  // Wallet / money
  wallet: Wallet,
  "wallet-outline": Wallet,
  // Delete
  "trash-outline": Trash2,
  trash: Trash2,
  "trash-2": Trash2,
  // Edit / create
  "create-outline": Pencil,
  pencil: Pencil,
  "pencil-outline": Pencil,
  // Flag
  flag: Flag,
  "flag-outline": Flag,
  // Filter
  filter: ListFilter,
  // Info / open
  "information-circle-outline": Info,
  "information-circle": Info,
  info: Info,
  "open-outline": ExternalLink,
  // Fitness / body
  "footsteps-outline": Footprints,
  footsteps: Footprints,
  "flame-outline": Flame,
  flame: Flame,
  "map-outline": MapPin,
  "map-pin": MapPin,
  location: MapPin,
  "person-outline": User,
  person: User,
  user: User,
  profile: User,
  "body-outline": User,
  "barbell-outline": Dumbbell,
  "fitness-outline": Dumbbell,
  fitness: Dumbbell,
  dumbbell: Dumbbell,
  "restaurant-outline": Utensils,
  "construct-outline": Wrench,
  "analytics-outline": ChartBar,
  // Navigation
  "arrow-back": ArrowLeft,
  "arrow-left": ArrowLeft,
  "arrow-forward": ArrowRight,
  "arrow-up": ArrowUp,
  "arrow-right": ArrowRight,
  "arrow-left-right": ArrowLeftRight,
  "arrow-undo-outline": Undo,
  "arrow-undo": Undo,
  undo: Undo,
  // Folder / list
  "folder-outline": Folder,
  folder: Folder,
  "repeat-outline": Repeat,
  // More / ellipsis
  "ellipsis-horizontal": Ellipsis,
  "ellipsis-horizontal-outline": Ellipsis,
  // Send / sparkles
  send: Send,
  sparkles: Sparkles,
  // Hourglass
  "hourglass-outline": Hourglass,
  hourglass: Hourglass,
  // Mail / tag
  mail: Mail,
  "mail-outline": Mail,
  tag: Tag,
  pricetag: Tag,
  // Star / zap / bookmark
  star: Star,
  zap: Zap,
  flash: Zap,
  bookmark: Bookmark,
  "bookmark-outline": Bookmark,
  // Minus / command
  minus: Minus,
  command: Command,
  // Settings / cog
  settings: Settings,
  "cog-outline": Cog,
  cog: Cog,
  "code-outline": Code,
  code: Code,
  // Misc
  "heart-outline": Heart,
  heart: Heart,
  "briefcase-outline": Briefcase,
  briefcase: Briefcase,
  "bulb-outline": Lightbulb,
  lightbulb: Lightbulb,
  "newspaper-outline": Newspaper,
  newspaper: Newspaper,
  "alert-circle": AlertCircle,
  "ellipse-outline": CircleCheck,
  warning: AlertCircle,
  "warning-outline": AlertCircle,
  diamond: Zap,
  leaf: Flame,
  list: FileText,
  shuffle: Shuffle,
  "logo-google": ExternalLink,
  moon: Moon,
  sunny: Sun,
  sun: Sun,
  "checkmark-done-outline": ListChecks,
  "bar-chart-outline": ChartBar,
  // AntDesign / Feather → Lucide (home, sync, folder, etc.)
  home: House,
  "bar-chart": ChartBar,
  checkcircle: CircleCheck,
  clockcircle: Clock,
  folder1: Folder,
  folderopen: Folder,
  reload1: RefreshCw,
  sync: RefreshCw,
  inbox: Inbox,
  question: CircleQuestionMark,
  shoppingcart: ShoppingCart,
  shopping: ShoppingCart,
  car: Car,
  book: Book,
  gift: Gift,
  phone: Phone,
  creditcard: CreditCard,
  key: Key,
  Trophy: Trophy,
  trophy: Trophy,
  camera: Camera,
  camerao: Camera,
  sound: Music,
  music: Music,
  coffee: Coffee,
  rest: Coffee,
  enviromento: Globe,
  earth: Globe,
  laptop: Laptop,
  team: Users,
  medicinebox: Stethoscope,
  playcircleo: Play,
  bank: Banknote,
  filetext1: FileText,
  wifi: Wifi,
  dashboard: Gauge,
  bulb1: Lightbulb,
  dropbox: Droplet,
  Safety: AlertCircle,
  hearto: Heart,
  skin: Shirt,
  linechart: ChartBar,
  mobile1: Phone,
  tool: Wrench,
  bells: Bell,
  cloud: Cloud,
  cloudo: Cloud,
  printer: Printer,
  videocamera: Video,
  video: Video,
  rocket1: Rocket,
  database: Database,
  pushpino: MapPin,
  pushpin: MapPin,
  tago: Tag,
  tags: Tag,
  piechart: ChartPie,
  barcode: Barcode,
  smileo: Heart,
  "smile-circle": Heart,
  like2: Heart,
  message1: Mail,
  solution1: FileText,
  file1: FileText,
  link: LinkIcon,
  checkcircleo: CircleCheck,
  clockcircleo: Clock,
  staro: Star,
  bars: ListFilter,
  "appstore-o": LayoutGrid,
  "cloud-check": CloudCheck,
  "cloud-off": CloudOff,
  "message-circle-outline": MessageCircle,
  "banknote-arrow-down": BanknoteArrowDown,
  circle: Circle,
  "list-checks": ListChecks,
  "square-pen": SquarePen,
  // Aliases for components / seed
  users: Users,
  globe: Globe,
  "globe-outline": Globe,
  bell: Bell,
  "refresh-cw": RefreshCw,
  "chatbubble-ellipses": MessageCircle,
  "chatbubble-outline": MessageCircle,
  "chatbubbles-outline": MessageCircle,
  "apps-outline": LayoutGrid,
  "link-outline": LinkIcon,
  language: Languages,
  "document-text": FileText,
  "trophy-outline": Trophy,
  "code-slash-outline": Code,
  "code-slash": Code,
  "people-outline": Users,
  "help-circle": CircleQuestionMark,
  business: Briefcase,
  "sparkles-outline": Sparkles,
  "happy-outline": Heart,
  "remove-outline": Minus,
  "walk-outline": Footprints,
  "list-outline": FileText,
  "sunny-outline": Sun,
  "calendar-number-outline": Calendar,
  "leaf-outline": Flame,
  "bicycle-outline": Bike,
  bike: Bike,
  "flash-outline": Zap,
  "water-outline": Droplet,
  "trending-up": ArrowUp,
  "trending-down": BanknoteArrowDown,
  "swap-horizontal": ArrowLeftRight,
  "download-outline": Download,
  "share-outline": Share2,
  paperclip: Paperclip,
  rocket: Rocket,
};

export type LucideIconName = keyof typeof ICON_MAP;

export interface IconProps {
  name: string;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  /** Optional press handler; when set, icon is wrapped in TouchableOpacity */
  onPress?: () => void;
  /** Optional NativeWind className for wrapper */
  className?: string;
  fill?: string;
}

export function Icon({
  name,
  size = 24,
  color,
  style,
  onPress,
  className,
  fill,
}: IconProps) {
  const Component = ICON_MAP[name as LucideIconName] ?? X;
  const content = fill ? (
    <Component size={size} color={color} style={style} fill={fill} />
  ) : (
    <Component size={size} color={color} style={style} />
  );
  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} className={className}>
        {content}
      </TouchableOpacity>
    );
  }
  if (className) {
    return <View className={className}>{content}</View>;
  }
  return content;
}

export { ICON_MAP };
