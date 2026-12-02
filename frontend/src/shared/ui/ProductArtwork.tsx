import { useState } from 'react';
import type { Product } from '@/shared/types/api';

interface ProductArtworkProps {
    product: Product;
    className?: string;
    eager?: boolean;
}

const TONE_MAP: Record<string, { bg: string; fg: string; line: string; accent: string }> = {
    hoodies: {
        bg: '#EFECE4',
        fg: 'var(--color-ink)',
        line: 'rgb(38 37 30 / 0.12)',
        accent: 'var(--color-accent)',
    },
    shoes: {
        bg: '#E8EAE6',
        fg: '#232824',
        line: 'rgb(35 40 36 / 0.12)',
        accent: 'var(--color-moss)',
    },
    accessories: {
        bg: '#F2EAE3',
        fg: '#2B231D',
        line: 'rgb(43 35 29 / 0.12)',
        accent: '#B85A26',
    },
};

const DEFAULT_TONE = {
    bg: '#EFECE6',
    fg: 'var(--color-ink)',
    line: 'rgb(38 37 30 / 0.12)',
    accent: 'var(--color-accent)',
};

export function ProductArtwork({ product, className = '', eager = false }: ProductArtworkProps) {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);

    if (product.image_url && failedUrl !== product.image_url) {
        return (
            <img
                src={product.image_url}
                alt={product.name}
                loading={eager ? 'eager' : 'lazy'}
                fetchPriority={eager ? 'high' : undefined}
                onError={() => setFailedUrl(product.image_url)}
                className={`h-full w-full object-cover ${className}`}
            />
        );
    }

    const slug = product.category?.slug ?? '';
    const tone = TONE_MAP[slug] ?? DEFAULT_TONE;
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
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.06em] uppercase opacity-75">
                <span className="inline-flex items-center gap-1.5">
                    <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: tone.accent }}
                    />
                    {product.category?.name ?? 'Catalog'}
                </span>
                <span className="tabular-nums">NL-{String(product.id).padStart(3, '0')}</span>
            </div>

            <div className="my-auto flex items-center justify-center py-4">
                <div
                    className="relative flex size-24 items-center justify-center rounded-2xl border bg-white/55 font-mono text-xl font-medium tracking-[-0.04em] shadow-[0_10px_28px_rgb(38_37_30/0.06)]"
                    style={{ borderColor: tone.line }}
                >
                    {monogram || 'NL'}
                </div>
            </div>

            <div
                className="flex items-center justify-between border-t pt-2.5 font-mono text-[11px] opacity-70"
                style={{ borderColor: tone.line }}
            >
                <span className="truncate pr-2">{product.slug}</span>
                <span className="shrink-0">Edition</span>
            </div>
        </div>
    );
}
