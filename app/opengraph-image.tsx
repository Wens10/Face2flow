import { ImageResponse } from 'next/og';

/**
 * Image Open Graph générée pour la racine du site (1200×630), aux couleurs
 * Face2Flow : fond noir, lignes de scan, halo jaune et typographie massive.
 * C'est elle que les réseaux affichent quand on partage face2flow.vercel.app.
 */

export const alt = 'Face2Flow — La culture plus proche de toi';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#000000',
          padding: '68px 72px',
          position: 'relative',
        }}
      >
        {/* Halo jaune */}
        <div
          style={{
            position: 'absolute',
            top: -180,
            right: -140,
            width: 760,
            height: 760,
            borderRadius: 9999,
            background:
              'radial-gradient(circle, rgba(228,181,49,0.34) 0%, rgba(228,181,49,0) 68%)',
            display: 'flex',
          }}
        />

        {/* Filet jaune en haut */}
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

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: 26,
              letterSpacing: 10,
              color: '#e4b531',
              textTransform: 'uppercase',
              display: 'flex',
            }}
          >
            Média culturel nouvelle génération
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: 104,
              lineHeight: 0.92,
              color: '#ffffff',
              fontWeight: 800,
              letterSpacing: -3,
              textTransform: 'uppercase',
              display: 'flex',
            }}
          >
            La culture plus
          </div>
          <div
            style={{
              fontSize: 104,
              lineHeight: 0.92,
              color: '#ffffff',
              fontWeight: 800,
              letterSpacing: -3,
              textTransform: 'uppercase',
              display: 'flex',
            }}
          >
            proche de toi
          </div>
          <div
            style={{
              marginTop: 18,
              fontSize: 76,
              lineHeight: 1,
              color: '#e4b531',
              fontWeight: 800,
              letterSpacing: -2,
              textTransform: 'uppercase',
              display: 'flex',
            }}
          >
            Exprime-toi sans filtre
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid rgba(228,181,49,0.4)',
            paddingTop: 26,
          }}
        >
          <div
            style={{
              fontSize: 54,
              color: '#ffffff',
              fontWeight: 800,
              letterSpacing: -1,
              display: 'flex',
            }}
          >
            FACE2FLOW
          </div>
          <div
            style={{
              fontSize: 24,
              color: '#aaaaaa',
              letterSpacing: 4,
              display: 'flex',
            }}
          >
            @face2flow
          </div>
        </div>
      </div>
    ),
    size,
  );
}
