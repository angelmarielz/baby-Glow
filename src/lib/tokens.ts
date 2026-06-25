import { customAlphabet } from "nanoid";

// Avoid lookalike characters (0/O, 1/l/I) so tokens are easier to type / read aloud.
const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz";

export const newFamilyToken = customAlphabet(alphabet, 22);
