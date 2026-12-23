import { ImageResponse } from 'next/og';
import { obtenirArticle } from '@/lib/donnees';

/** Image Open Graph générée pour chaque article. */

export const alt = 'Article Face2Flow';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({
  params,
}: {
  params: { slug: string };
}) {
  const article = await obtenirArticle(params.slug);

  const titre = article?.titre ?? 'Face2Flow';
  const categorie = article?.categorie ?? 'Culture urbaine';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#0a0a0a',
          padding: '64px 72px',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            bottom: -220,
            left: -160,
            width: 720,
            height: 720,
            borderRadius: 9999,
            background:
              'radial-gradient(circle, rgba(228,181,49,0.3) 0%, rgba(228,181,49,0) 68%)',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            background: '#e4b531',
            display: 'flex',
          }}
        />

        <div style={{ display: 'flex' }}>
          <div
            style={{
              background: '#e4b531',
              color: '#000000',
              padding: '10px 22px',
              fontSize: 24,
              letterSpacing: 6,
              textTransform: 'uppercase',
              fontWeight: 700,
              display: 'flex',
            }}
          >
            {categorie}
          </div>
        </div>

        <div
          style={{
            fontSize: titre.length > 70 ? 58 : 76,
            lineHeight: 1.04,
            color: '#ffffff',
            fontWeight: 800,
            letterSpacing: -2,
            textTransform: 'uppercase',
            display: 'flex',
            maxWidth: 1000,
          }}
        >
          {titre}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid rgba(228,181,49,0.4)',
            paddingTop: 24,
          }}
        >
          <div
            style={{
              fontSize: 46,
              color: '#e4b531',
              fontWeight: 800,
              letterSpacing: -1,
              display: 'flex',
            }}
          >
            FACE2FLOW
          </div>
          <div
            style={{
              fontSize: 22,
              color: '#aaaaaa',
              letterSpacing: 4,
              textTransform: 'uppercase',
              display: 'flex',
            }}
          >
            Exprime-toi sans filtre
          </div>
        </div>
      </div>
    ),
    size,
  );
}
