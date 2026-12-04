/** 返回新增、内容变化与已删除的路径 */
export function diffHashes(previous: Record<string, string>, current: Record<string, string>): string[] {
  const changed = Object.keys(current).filter((p) => previous[p] !== current[p]);
  const removed = Object.keys(previous).filter((p) => !(p in current));
  return [...changed, ...removed].sort();
}
