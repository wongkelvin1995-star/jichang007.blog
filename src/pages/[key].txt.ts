// IndexNow 密钥文件：仅在配置 INDEXNOW_KEY 时生成
import { SITE } from '../lib/site.ts';

export const getStaticPaths = () => (/^[A-Za-z0-9-]{8,128}$/.test(SITE.indexNowKey) ? [{ params: { key: SITE.indexNowKey } }] : []);
export const GET = () => new Response(SITE.indexNowKey, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
