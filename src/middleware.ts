import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextRequest } from 'next/server';

const intlMiddleware = createMiddleware(routing);

export default function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    // 🔒 อย่าให้ next-intl จับไฟล์ระบบ
    if (
        pathname === '/sitemap.xml' ||
        pathname === '/robots.txt'
    ) {
        return;
    }

    const response = intlMiddleware(req);

    // Check the redirect target: the request host can be localhost behind a proxy.
    const location = response?.headers.get('location');

    if (location) {
        const redirectUrl = new URL(location, req.url);
        const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(redirectUrl.hostname);

        if (!isLocal && redirectUrl.port === '3000') {
            redirectUrl.port = '';
            response.headers.set('location', redirectUrl.toString());
        }
    }

    return response;
}

export const config = {
    matcher: [
        '/',
        '/(th|en|ja)/:path*'
    ]
};
