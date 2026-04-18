export type BlockType =
  | "paragraph"
  | "heading"
  | "subheading"
  | "list"
  | "ordered-list"
  | "quote"
  | "divider"
  | "highlight-box"
  | "badge"
  | "columns"
  | "button"
  | "image"
  | "table"
  | "spacer";

export type ImageWidth = "full" | "lg" | "md" | "sm";
export type ObjectFit = "cover" | "contain" | "fill";
export type CardMode = "button" | "card";
export type CardSize = "sm" | "md" | "lg" | "xl";

export type FontFamily = "kfupm" | "ibm";
export type TextAlign = "left" | "center" | "right";
export type TextSize = "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl";
export type ButtonVariant = "filled" | "outline" | "ghost";

export interface ColumnDef {
  id: string;
  blocks: Block[];
}

export interface Block {
  id: string;
  type: BlockType;
  content?: string;
  items?: string[];
  font?: FontFamily;
  size?: TextSize;
  color?: string;
  align?: TextAlign;
  bold?: boolean;
  italic?: boolean;
  boxColor?: string;
  columns?: ColumnDef[];
  columnCount?: 2 | 3;
  label?: string;
  linkType?: "subpage" | "url";
  subPageId?: string;
  href?: string;
  buttonVariant?: ButtonVariant;
  src?: string;
  imageWidth?: ImageWidth;
  objectFit?: ObjectFit;
  rounded?: boolean;
  cardMode?: CardMode;
  cardSize?: CardSize;
  tableHeaders?: string[];
  tableRows?: string[][];
  tableStriped?: boolean;
  tableBordered?: boolean;
  spacerHeight?: number;
}

export interface SlidePage {
  id: string;
  title: string;
  blocks: Block[];
}

export type SlideVisibility = "shown" | "locked" | "hidden";

export interface Slide {
  id: number;
  slug: string;
  title: string;
  heading: string;
  order_index: number;
  blocks: Block[];
  sub_pages: SlidePage[];
  visibility: SlideVisibility;
  lock_message: string;
  created_at: string;
  updated_at: string;
}

export const KFUPM_COLORS = [
  { name: "Teal", value: "#115F66" },
  { name: "Light Teal", value: "#1A8F99" },
  { name: "Cream", value: "#ECE0C7" },
  { name: "Gold", value: "#D4A843" },
  { name: "Dark Navy", value: "#0A1628" },
  { name: "White", value: "#FFFFFF" },
  { name: "Muted", value: "#6B7280" },
  { name: "Dark Muted", value: "#374151" },
  { name: "Light Gray", value: "#F3F4F6" },
  { name: "Teal Pale", value: "#E8F4F5" },
];

export const FONT_LABELS: Record<FontFamily, string> = {
  kfupm: "KFUPM Display",
  ibm: "IBM Plex Sans",
};

export const SIZE_LABELS: Record<TextSize, string> = {
  xs: "XS",
  sm: "SM",
  base: "Base",
  lg: "LG",
  xl: "XL",
  "2xl": "2XL",
  "3xl": "3XL",
};

export function defaultFontForType(type: BlockType): FontFamily {
  switch (type) {
    case "heading":
    case "subheading":
    case "badge":
    case "button":
      return "kfupm";
    default:
      return "ibm";
  }
}

export function getFontStyle(font?: FontFamily): string {
  switch (font) {
    case "kfupm":
      return "'KFUPM Display', sans-serif";
    case "ibm":
      return "'IBM Plex Sans Arabic', 'IBM Plex Sans', sans-serif";
    default:
      return "inherit";
  }
}
