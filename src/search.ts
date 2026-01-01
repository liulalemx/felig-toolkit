export class Search {
    /**
     * Normalizes Amharic text for search indexing and querying.
     * Handles homophones and labialized sound alignments.
     * 
     * @param text The input Amharic text.
     * @returns The normalized string.
     */
    static normalize(text: string): string {
        if (!text) return "";

        let normalized = text;

        // 1. Homophone Normalization (Orthography)
        normalized = this.normalizeHomophones(normalized);

        // 2. Labialized Sound Alignment (Phonetic)
        normalized = this.normalizeLabialized(normalized);

        return normalized;
    }

    private static normalizeHomophones(text: string): string {
        return text
            // 'ha' sounds: ሐ, ኀ, ኸ -> ሀ
            // Note: ኸ is sometimes preserved as distinct 'kha', but user asked for homophones. 
            // In strict Amharic, ኸ is distinct. ሐ and ኀ are homophones of ሀ. 
            // We will map ሐ and ኀ to ሀ. 
            // If the user wants 100% recall for poor spelling, we might include ኸ (kha) -> h (ha) or k (ka)? 
            // Usually ኸ is distinct. standard homophones are (ሀ ሐ ኀ), (ሰ ሠ), (አ ዐ), (ጸ ፀ).
            .replace(/[ሐኀ]/g, 'ሀ')
            .replace(/[ሑኁ]/g, 'ሁ')
            .replace(/[ሒኺ]/g, 'ሂ') // ኺ is khi. 
            .replace(/[ሒኂ]/g, 'ሂ')
            .replace(/[ሓኃ]/g, 'ሃ')
            .replace(/[ሔኄ]/g, 'ሄ') // he
            .replace(/[ሕኅ]/g, 'ህ')
            .replace(/[ሖኆ]/g, 'ሆ')

            // 'se' sounds: ሠ -> ሰ
            .replace(/ሠ/g, 'ሰ')
            .replace(/ሡ/g, 'ሱ')
            .replace(/ሢ/g, 'ሲ')
            .replace(/ሣ/g, 'ሳ')
            .replace(/ሤ/g, 'ሴ')
            .replace(/ሥ/g, 'ስ')
            .replace(/ሦ/g, 'ሶ')

            // 'a' sounds: ዐ -> አ
            .replace(/ዐ/g, 'አ')
            .replace(/ዑ/g, 'ኡ')
            .replace(/ዒ/g, 'ኢ')
            .replace(/ዓ/g, 'ኣ')
            .replace(/ዔ/g, 'ኤ')
            .replace(/ዕ/g, 'እ')
            .replace(/ዖ/g, 'ኦ')

            // 'tse' sounds: ፀ -> ጸ
            .replace(/ፀ/g, 'ጸ')
            .replace(/ፁ/g, 'ጹ')
            .replace(/ፂ/g, 'ጺ')
            .replace(/ፃ/g, 'ጻ')
            .replace(/ፄ/g, 'ጼ')
            .replace(/ፅ/g, 'ጽ')
            .replace(/ፆ/g, 'ጾ');
    }

    private static normalizeLabialized(text: string): string {
        // Resolve labialized sounds (ፏ vs ፍዋ).
        // Strategy: Normalize extended forms (C + wa) to the single labialized character if it exists.
        // Example: ፍ (fi/f) + ዋ (wa) -> ፏ (fwa)

        // This is a complex mapping because 'wa' is U+120B (ዋ).
        // Pattern: [Consonant-6th-Order] + ዋ -> Labialized Character

        // Note: We'll iterate through common labialized maps.
        // Since we already normalized homophones, we should use the normalized bases for the map if applicable.

        // Map: Base(6th) + ዋ -> Labialized

        const labialMap: Record<string, string> = {
            'ሁዋ': 'ኋ', // Hu + wa -> Hwa (Actually usually ኋ is from ኈ or similar, but ኋ is U+1283 'Hwa')
            'ሉዋ': 'ሏ',
            'ሙዋ': 'ሟ',
            'ሩዋ': 'ሯ',
            'ሱዋ': 'ሷ',
            'ሹዋ': 'ሿ',
            'ቁዋ': 'ቋ',
            'ቡዋ': 'ቧ',
            'ቱዋ': 'ቷ',
            'ቹዋ': 'ቿ',
            // 'ሁዋ' dupe removed
            'ኑዋ': 'ኗ',
            'ኙዋ': 'ኟ',
            'ኩዋ': 'ኳ',
            'ዙዋ': 'ዟ',
            'ዡዋ': 'ዧ',
            'ዱዋ': 'ዷ',
            'ጁዋ': 'ጇ',
            'ጉዋ': 'ጓ',
            'ጡዋ': 'ጧ',
            'ጩዋ': 'ጯ',
            'ጹዋ': 'ጿ',
            'ፉዋ': 'ፏ',
            'ፑዋ': 'ፗ',
            // Homophone normalized bases:
            // 'ሠ' became 'ሰ'. 'ፀ' became 'ጸ'. 'ኀ' ,'ሐ' became 'ሀ'.
            // 'ሁዋ' covers 'ሁ' + 'ዋ'. 
            // What about 'ሑዋ'? 'ሑ' became 'ሁ' in step 1. So 'ሁዋ' covers it.
        };

        // The input could have "ፍ" + "ዋ" (Sadis + Wa) OR "ፉ" + "ዋ" (Kaib + Wa)? 
        // Usually pronunciation "Fwa" is written "ፏ". 
        // "ፍዋ" is strict literal "F-Wa". 
        // "ፉዋ" is "Fu-Wa". 
        // User example: "ፏ vs ፍዋ". ፍ is 6th order (Sadis).

        let res = text;

        // We need to replace strict sequences.
        // Since keys are variable length, we might want a loop or regex.
        // But essentially we are looking for [Char][Char:Wa].

        // Let's do a pass. 'ዋ' is \u120B.
        // We look for [Any Consonant 6th order] + ዋ.
        // But explicit mapping is safer.

        // We also need to handle the other direction? 
        // If user types 'ፏ' and stored is 'ፍዋ' (unlikely if we normalize).
        // We will pick 'ፏ' (Composition) as the canonical form.

        // For efficiency, we can use a regex constructed from keys.
        // Note: keys in labialMap above use 'u' (2nd order) or 'i' or '6th'?
        // User said "ፍዋ". 'ፍ' is U+134D (Sadis). 'ፉ' is U+1349 (Kaib).
        // Is it F-Wa or Fu-Wa? Usually F-Wa.
        // Let's add Sadis + Wa mappings.

        const sadisWaMap: Record<string, string> = {
            'ህዋ': 'ኋ',
            'ልዋ': 'ሏ',
            'ምዋ': 'ሟ',
            'ርዋ': 'ሯ',
            'ስዋ': 'ሷ',
            'ሽዋ': 'ሿ',
            'ቅዋ': 'ቋ',
            'ብዋ': 'ቧ',
            'ትዋ': 'ቷ',
            'ችዋ': 'ቿ',
            'ንዋ': 'ኗ',
            'ኝዋ': 'ኟ',
            'ክዋ': 'ኳ',
            'ዝዋ': 'ዟ',
            'ዥዋ': 'ዧ',
            'ድዋ': 'ዷ',
            'ጅዋ': 'ጇ',
            'ግዋ': 'ጓ',
            'ጥዋ': 'ጧ',
            'ጭዋ': 'ጯ',
            'ጽዋ': 'ጿ',
            'ፍዋ': 'ፏ',
            'ፕዋ': 'ፗ',
            // 'አዋ'? -> 'ዋ' is just 'Wa'. 'አ' is 'a'. 'እ' is 'e'. 'እዋ' -> 'ዋ'? No.
            // 'እዋ' (E-Wa) -> ኋላ (Hwa)? No.
        };
        // Construct regex
        const map = { ...labialMap, ...sadisWaMap };
        const patterns = Object.keys(map).sort((a, b) => b.length - a.length); // Longest match first
        const regex = new RegExp(patterns.join("|"), "g");

        res = res.replace(regex, (match) => map[match]);

        return res;
    }
}

export default Search;
