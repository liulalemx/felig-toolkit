
import Search from "../dist/search.js";

describe("Search", () => {
    test("Normalize Homophones", () => {
        expect(Search.normalize("ፀሐይ")).toBe("ጸሀይ");
        expect(Search.normalize("ሠላም")).toBe("ሰላም");
        expect(Search.normalize("ዓለም")).toBe("ኣለም"); // ዐ -> አ, ዓ -> ኣ ? 
        // In the code: ዐ -> አ, ዓ -> ኣ.
        // Let's check the code:
        // .replace(/ዐ/g, 'አ')
        // .replace(/ዓ/g, 'ኣ')
    });

    test("Normalize Labialized", () => {
        expect(Search.normalize("ፍዋ")).toBe("ፏ");
        // Check homophone + labialized
        // ፅ(Tse) -> ጽ. ፅዋ -> ጽዋ -> ጿ.
        // .replace(/ፅ/g, 'ጽ') -> ፅዋ becomes ጽዋ.
        // sadisWaMap: 'ጽዋ': 'ጿ'
        expect(Search.normalize("ፅዋ")).toBe("ጿ");
    });
});
