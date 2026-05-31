import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://grabbatime.com'
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/dashboard/', '/sign-in/', '/sign-up/', '/admin/', '/dev/', '/oauth-complete/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
