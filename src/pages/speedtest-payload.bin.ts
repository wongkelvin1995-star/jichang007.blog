// 构建时生成 8 MiB 不可压缩的同源测速文件
export const GET = () => {
  const size = 8 * 1024 * 1024;
  const data = new Uint8Array(size);
  let x = 0x9e3779b9;
  const view = new DataView(data.buffer);
  for (let i = 0; i < size; i += 4) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; view.setUint32(i, x >>> 0); }
  return new Response(data, { headers: { 'Content-Type': 'application/octet-stream' } });
};
