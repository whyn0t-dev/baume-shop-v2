import React from "react";
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import useTilt from "./motion/useTilt";

export default function ProductCard({ product, onQuickAdd }) {
	const tilt = useTilt(6);
	const hasDiscount =
		product.compare_price && product.compare_price > product.price;

	return (
		<article
			data-testid={`product-card-${product.slug}`}
			{...tilt}
			className="baume-tilt group relative h-full bg-baume-white border border-baume-border rounded-2xl overflow-hidden flex flex-col hover:border-baume-burgundy/30"
		>
			<span className="baume-tilt__glow" aria-hidden="true" />
			{/* IMAGE */}
			<Link
				to={`/produit/${product.slug}`}
				className="block aspect-[4/5] bg-baume-ivory overflow-hidden"
			>
				<img
					src={product.image}
					alt={product.name}
					loading="lazy"
					className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
				/>
			</Link>

			{/* BADGES */}
			{product.bestseller && (
				<span className="absolute top-3 left-3 bg-baume-burgundy text-baume-white text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full">
					Best-seller
				</span>
			)}

			{hasDiscount && (
				<span className="absolute top-3 right-3 bg-baume-ivory text-baume-burgundy text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border border-baume-border">
					Coffret
				</span>
			)}

			{/* CONTENT */}
			<div className="p-5 flex-1 flex flex-col">
				<Link to={`/produit/${product.slug}`} className="flex-1">
					<h3 className="font-editorial text-[22px] leading-[28px] text-baume-charcoal group-hover:text-baume-burgundy transition-colors">
						{product.name}
					</h3>

					<p className="mt-1 text-[13px] leading-[20px] text-baume-muted line-clamp-2">
						{product.tagline}
					</p>

					{/* BENEFITS (nouveau bloc clé) */}
					{product.benefits?.length > 0 && (
						<div className="mt-3 flex flex-wrap gap-1.5">
							{product.benefits.slice(0, 3).map((benefit, idx) => (
								<span
									key={idx}
									className="text-[11px] px-2 py-0.5 rounded-full border border-baume-border text-baume-muted"
								>
									{benefit}
								</span>
							))}
						</div>
					)}

					{/* COMPOSITION */}
					{product.composition && (
						<p className="mt-2 text-[11px] text-baume-muted line-clamp-1">
							{product.composition}
						</p>
					)}
				</Link>

				{/* PRICE + CTA (réorganisé pour conversion) */}
				<div className="mt-4 flex flex-col gap-3">
					<div className="flex items-baseline justify-between">
						<div className="flex items-baseline gap-2">
							<span className="font-medium text-[16px] text-baume-charcoal">
								{product.price.toFixed(2)} CHF
							</span>

							{hasDiscount && (
								<span className="text-[13px] text-baume-muted line-through">
									{product.compare_price.toFixed(2)}
								</span>
							)}
						</div>

						{product.variants?.[0]?.stock <= 5 &&
							product.variants?.[0]?.stock > 0 && (
								<span className="text-[11px] text-amber-600 font-medium">
									Plus que {product.variants[0].stock} en stock
								</span>
							)}
					</div>
					{onQuickAdd && (
						<button
							onClick={(e) => {
								e.preventDefault();

								const needsSize = product.sizes?.length > 0;
								const needsColor = product.colors?.length > 0;
								const hasMultipleVariants = product.variants?.length > 1;

								// Si le produit nécessite un choix → rediriger vers la page produit
								if (needsSize || needsColor || hasMultipleVariants) {
									window.location.href = `/produit/${product.slug}`;
									return;
								}

								// Sinon ajout direct avec la première variante disponible
								const firstVariant =
									product.variants?.find((v) => v.available) ||
									product.variants?.[0];
								onQuickAdd({
									...product,
									variant_id: firstVariant?.id,
									price: firstVariant?.price ?? product.price,
								});
							}}
							data-testid={`quick-add-${product.slug}`}
							aria-label={`Ajouter ${product.name} au panier`}
							className="h-9 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-baume-ivory text-baume-burgundy text-[12px] font-semibold hover:bg-baume-burgundy hover:text-baume-white transition-colors border border-baume-border"
						>
							<ShoppingBag className="h-3.5 w-3.5" />
							{product.sizes?.length > 0 ||
							product.colors?.length > 0 ||
							product.variants?.length > 1
								? "Choisir"
								: "Ajout rapide"}
						</button>
					)}
				</div>
			</div>
		</article>
	);
}
