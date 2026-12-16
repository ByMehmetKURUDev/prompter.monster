/** Line diff (LCS) for the version comparison; large inputs fall back to a set difference. */
export function lineDiff(a: string, b: string): { kind: "same" | "add" | "del"; text: string }[] {
  const A = a.split("\n");
  const B = b.split("\n");
  if (A.length * B.length > 4_000_000) {
    const sa = new Set(A);
    const sb = new Set(B);
    return [...A.filter((l) => !sb.has(l)).map((text) => ({ kind: "del" as const, text })), ...B.filter((l) => !sa.has(l)).map((text) => ({ kind: "add" as const, text }))];
  }
  const dp: Uint32Array[] = Array.from({ length: A.length + 1 }, () => new Uint32Array(B.length + 1));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: { kind: "same" | "add" | "del"; text: string }[] = [];
  let i = 0;
  let j = 0;
  while (i < A.length && j < B.length) {
    if (A[i] === B[j]) {
      out.push({ kind: "same", text: A[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ kind: "del", text: A[i++] });
    else out.push({ kind: "add", text: B[j++] });
  }
  while (i < A.length) out.push({ kind: "del", text: A[i++] });
  while (j < B.length) out.push({ kind: "add", text: B[j++] });
  return out;
}
