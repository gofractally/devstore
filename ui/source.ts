// Text is used at the copy/paste boundary only. Transactions and PQL carry bytes.
const alphabet = "abcdefghijklmnopqrstuvwxyz234567";
export function toCid(bytes: Uint8Array): string {
    if (bytes.length !== 36 || bytes[0] !== 1 || bytes[1] !== 112 || bytes[2] !== 18 || bytes[3] !== 32)
        throw Error("Use a CIDv1 Files folder with a SHA-256 digest.");
    let bits = 0, n = 0, text = "b";
    for (const byte of bytes) {
        n = n << 8 | byte;
        bits += 8;
        while (bits >= 5) text += alphabet[(n >>> (bits -= 5)) & 31];
    }
    return text + alphabet[(n << (5 - bits)) & 31];
}
export function fromCid(text: string): Uint8Array {
    if (!/^bafybei[a-z2-7]{52}$/.test(text)) throw Error("Enter a Files folder CID starting with bafybei.");
    let n = 0, bits = 0;
    const out = [];
    for (const c of text.slice(1)) {
        bits += 5;
        n = n << 5 | alphabet.indexOf(c);
        if (bits >= 8) out.push(n >>> (bits -= 8) & 255);
    }
    const bytes = new Uint8Array(out);
    if (toCid(bytes) !== text) throw Error("This folder CID is not canonical.");
    return bytes;
}
export function hex(bytes: Uint8Array) {
    return Array.from(bytes, byte => byte.toString(16).padStart(2,"0")).join("");
}
export function unhex(text: string, size: number) {
    if (text.length !== size * 2 || !/^[\da-f]+$/i.test(text)) throw Error("Expected exactly " + size * 2 + " hexadecimal characters.");
    return Uint8Array.from(text.match(/../g)!, pair => parseInt(pair,16));
}
export function route(cid: Uint8Array, digest: Uint8Array) {
    if (digest.length !== 32) throw Error("Missing source fingerprint.");
    return "/#fork=" + toCid(cid) + "&digest=" + hex(digest);
}
export function sourceFields(folder: string, github: string, commit: string, fingerprint: string) {
    if (!folder && !github) throw Error("Enter a Files CID or a GitHub repository and commit.");
    const parts = github.split("/");
    if (github && (parts.length !== 2 || parts.some(s => !/^[A-Za-z0-9._-]{1,64}$/.test(s) || s === "." || s === "..")))
        throw Error("Give the GitHub owner and repository as owner/repo.");
    if (!!github !== !!commit) throw Error("Specify both the repository and its full commit ID.");
    return {cid: folder ? fromCid(folder) : new Uint8Array(), digest: unhex(fingerprint,32),
            repository: github, revision: commit ? unhex(commit,20) : new Uint8Array()};
}
