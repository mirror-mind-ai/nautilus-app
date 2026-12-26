import { createContext } from "react";

/**
 * CR426: true around a persona's conversation, whose files are at its desk. There a bare word with any extension is a
 * candidate the disk decides, and with no desk known no relative name is checked, since the native side would answer
 * from the app's own root. A Journey's conversation reads as before (D4).
 */
export const DeskLinksContext = createContext(false);
