import type { Product } from '../types/api';

interface ProductArtworkProps {
    product: Product;
    className?: string;
}

const TONE_MAP: Record<string, { bg: string; fg: string; ring: string }> = {
    hoodies: { bg: '#ECEBE4', fg: '#1D2B27', ring: '#D5D4CA' },
    shoes: { bg: '#EAECEF', fg: '#1F242B', ring: '#D2D6DC' },
    accessories: { bg: '#EFEBE6', fg: '#2D241C', ring: '#DCD4C9' },
};

export function ProductArtwork({ product, className = '' }: ProductArtworkProps) {
    if (product.image_url) {
        return (
            <img
                src={product.image_url}
                alt={product.name}
                loading="lazy"
                className={`h-full w-full object-cover ${className}`}
            />
        );
    }

    const slug = product.category?.slug ?? '';
    const tone = TONE_MAP[slug] ?? { bg: '#F2F2EE', fg: '#1E1E1C', ring: '#DDDDD6' };
    const monogram = product.name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');

    return (
        <div
            className={`relative flex h-full w-full flex-col justify-between p-5 ${className}`}
            style={{ backgroundColor: tone.bg, color: tone.fg }}
        >
            <div className="flex items-center justify-between text-[11px] font-medium tracking-wider uppercase opacity-70">
                <span>{product.category?.name ?? 'Catalog'}</span>
                <span className="tabular-nums">#{String(product.id).padStart(3, '0')}</span>
            </div>

            <div className="my-auto flex items-center justify-center py-4">
                <div
                    className="flex size-24 items-center justify-center rounded-full border text-2xl font-semibold tracking-tight"
                    style={{ borderColor: tone.ring }}
                >
                    {monogram || 'NL'}
                </div>
            </div>

            <div className="flex items-center justify-between border-t pt-3 text-xs opacity-75" style={{ borderColor: tone.ring }}>
                <span className="truncate pr-2 font-medium">{product.slug}</span>
                <span className="shrink-0">Studio</span>
            </div>
        </div>
    );
}
