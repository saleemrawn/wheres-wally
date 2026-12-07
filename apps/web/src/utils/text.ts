const listFormat = new Intl.ListFormat("en", { type: "conjunction" });

// "Wally", "Wally and Wenda", "Wally, Wenda, and Odlaw"
const formatList = (items: string[]): string => listFormat.format(items);

export { formatList };
