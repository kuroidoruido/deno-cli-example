import { crayon } from "crayon";
import figlet from "figlet";
import {
  Computed,
  Effect,
  handleInput,
  handleKeyboardControls,
  handleMouseControls,
  Rectangle,
  Signal,
  Tui,
} from "tui";
import {
  ComboBox,
  Input,
  InputRectangle,
  Label,
  LabelRectangle,
} from "tui/components";
import { GridLayout } from "tui/layout";

const tui = new Tui({
  refreshRate: 1000 / 60, // Run in 60FPS
  style: crayon.bgBlack,
});

tui.dispatch(); // Close Tui on CTRL+C

handleInput(tui);
handleMouseControls(tui);
handleKeyboardControls(tui);

const AVAILABLE_FONTS = [
  "1Row",
  "3-D",
  "3D Diagonal",
  "3D-ASCII",
  "3x5",
  "4Max",
  "5 Line Oblique",
  "Standard",
  "Ghost",
  "Big",
  "Block",
  "Bubble",
  "Digital",
  "Ivrit",
  "Mini",
  "Script",
  "Shadow",
  "Slant",
  "Small",
  "Speed",
  "Tinker-Toy",
];
const DEFAULT_FONT = 7;
const fontIndex = new Signal<number | undefined>(DEFAULT_FONT);
const font = new Computed(() =>
  AVAILABLE_FONTS[fontIndex.value ?? DEFAULT_FONT]
);
const text = new Signal("Hello, world!");
const asciiText = new Signal("");

new Effect(async () => {
  const whiteSpaces = new Array(100).fill(" ").join("");
  let newAsciiText = await figlet(text.value, { font: font.value });
  const newAsciiTextRows = newAsciiText.split("\n").length;
  const asciiTextRows = asciiText.value.split("\n").length;
  if (newAsciiTextRows < asciiTextRows) {
    newAsciiText += "\n" +
      new Array(asciiTextRows - newAsciiTextRows).fill(whiteSpaces).join("\n");
  }
  asciiText.value = newAsciiText;
});

const layout = new GridLayout({
  rectangle: tui.rectangle,
  pattern: [
    ["input", "combobox"],
    ["result", "result"],
    ["result", "result"],
    ["result", "result"],
    ["result", "result"],
    ["result", "result"],
    ["result", "result"],
  ],
  gapX: 1,
  gapY: 1,
});

const inputRectangle = new Computed((): InputRectangle => {
  const rect = layout.element("input");
  return ({
    column: rect.value.column,
    row: rect.value.row,
    width: rect.value.width,
  });
});
const comboboxRectangle = new Computed((): Rectangle => {
  const rect = layout.element("combobox");
  return ({
    column: rect.value.column,
    row: rect.value.row,
    width: rect.value.width,
    height: 1,
  });
});
const labelRectangle = new Computed((): LabelRectangle => {
  const rect = layout.element("result");
  return ({
    column: rect.value.column,
    row: rect.value.row,
    width: rect.value.width,
    height: rect.value.height,
  });
});

new Input({
  parent: tui,
  placeholder: "type here",
  theme: {
    base: crayon.bgLightBlack,
    focused: crayon.bgLightGreen,
    active: crayon.bgYellow,
    cursor: { base: crayon.blue },
  },
  text,
  rectangle: inputRectangle,
  zIndex: 0,
});

new ComboBox({
  parent: tui,
  items: AVAILABLE_FONTS,
  placeholder: "choose a style",
  selectedItem: fontIndex,
  theme: {
    base: crayon.bgGreen,
    focused: crayon.bgLightGreen,
    active: crayon.bgYellow,
  },
  rectangle: comboboxRectangle,
  zIndex: 1000,
});

new Label({
  parent: tui,
  text: asciiText,
  multiCodePointSupport: true,
  theme: {
    base: crayon.bgBlack,
  },
  rectangle: labelRectangle,
  zIndex: 0,
  overwriteRectangle: true,
});

tui.run();
