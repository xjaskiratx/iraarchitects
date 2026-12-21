import type { MediaAsset } from '@/types/architecture'

interface MediaFrameProps {
  asset: MediaAsset
  className?: string
  priority?: boolean
  autoPlay?: boolean
  loop?: boolean
  muted?: boolean
}

/**
 * Renders either a responsive architectural photograph or an ambient/inline video
 * with consistent aspect-ratio handling and mobile-safe video attributes.
 */
export function MediaFrame({
  asset,
  className = '',
  priority = false,
  autoPlay = true,
  loop = true,
  muted = true,
}: MediaFrameProps) {
  if (asset.kind === 'video') {
    return (
      <video
        className={`h-full w-full object-cover ${className}`}
        src={asset.src}
        poster={asset.poster}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline
        preload={priority ? 'auto' : 'metadata'}
        aria-label={asset.alt}
      />
    )
  }

  return (
    <img
      className={`h-full w-full object-cover ${className}`}
      src={asset.src}
      alt={asset.alt}
      width={asset.width}
      height={asset.height}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
    />
  )
}
