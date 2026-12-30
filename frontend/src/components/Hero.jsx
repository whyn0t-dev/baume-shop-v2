import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import TrackedBanner from "./TrackedBanner";
import ShapedFrame from "./motion/ShapedFrame";
import Sticker from "./motion/Sticker";
import { hasFinePointer, prefersReducedMotion } from "./motion/shapes";

const DELAY = 6000;

const SLIDES = [
	{
		id: "hero-boutique",
		tag: "Boutique · Genève · Depuis 2021",
		title: "Prenez soin de vous,\nsans honte ni compromis.",
		sub: "Des produits choisis avec exigence pour chaque phase de votre vie — cycle, intimité, maternité, ménopause.",
		cta: { label: "Découvrir ma routine", to: "/shop/besoin" },
		ctaSecondary: { label: "Voir les best-sellers", to: "/shop/produit" },
		image:
			"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop",
		background: "bg-baume-burgundy",
		tone: "dark",
		shape: "galet",
		stickers: [{ text: "Sans\nhonte", tone: "taupe" }, { text: "Genève", tone: "ivory" }],
	},
	{
		id: "hero-cycle",
		tag: "Cycle & bien-être",
		title: "Votre cycle,\nvotre rythme.",
		sub: "Culottes menstruelles, cups, soins intimes — des solutions pensées pour que vos règles ne vous ralentissent plus.",
		cta: { label: "Explorer les produits", to: "/shop/produit" },
		ctaSecondary: { label: "Lire nos guides", to: "/guides" },
		image:
			"https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop",
		background: "bg-[#ead7cb]",
		tone: "light",
		shape: "fleur",
		stickers: [{ text: "Votre\nrythme", tone: "burgundy" }, { text: "Tout\ndoux", tone: "ivory" }],
	},
	{
		id: "hero-postpartum",
		tag: "Post-partum & maternité",
		title: "Le post-partum\nmérite qu'on en parle.",
		sub: "Des produits doux et adaptés pour les semaines qui suivent l'accouchement — conçus avec des sage-femmes.",
		cta: { label: "Voir les soins", to: "/shop/besoin" },
		ctaSecondary: { label: "Nos expertes", to: "/ateliers" },
		image:
			"https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop",
		background: "bg-[#efe4da]",
		tone: "light",
		shape: "petale",
		stickers: [{ text: "Parlons\nen", tone: "taupe" }, { text: "Avec des\nsage-femmes", tone: "burgundy" }],
	},
	{
		id: "hero-menopause",
		tag: "Ménopause & transitions",
		title: "La ménopause\nn'est pas une fin.",
		sub: "Accompagnement, produits adaptés et ateliers animés par des expertes — parce que chaque transition mérite du soutien.",
		cta: { label: "Découvrir", to: "/shop/besoin" },
		ctaSecondary: { label: "Nos ateliers", to: "/ateliers" },
		image:
			"https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop",
		background: "bg-baume-taupe",
		tone: "light",
		shape: "trefle",
		stickers: [{ text: "Pas\nune fin", tone: "burgundy" }, { text: "Soutien", tone: "ivory" }],
	},
	{
		id: "hero-intimite",
		tag: "Intimité & désir",
		title: "Le plaisir féminin\nn'a rien à prouver.",
		sub: "Lubrifiants naturels, accessoires et conseils — une approche décomplexée de l'intimité, sans tabou.",
		cta: { label: "Explorer", to: "/shop/produit" },
		ctaSecondary: { label: "Faire le quiz", to: "/quiz" },
		image:
			"https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop",
		background: "bg-baume-burgundyDark",
		tone: "dark",
		shape: "goutte",
		stickers: [{ text: "Sans\ntabou", tone: "taupe" }, { text: "Conseils", tone: "ivory" }],
	},
];

const photo = (url, width) => `${url}&w=${width}&q=80`;

function SlideText({ slide, ghost = false }) {
	const dark = slide.tone === "dark";
	const Title = ghost ? "p" : "h1";
	const rise = (delay) =>
		ghost ? undefined : { animation: `heroRise 0.6s ${delay}s cubic-bezier(0.22, 1, 0.36, 1) backwards` };
	return (
		<>
			<p
				className={`text-[11px] uppercase tracking-[0.3em] font-semibold mb-5 ${dark ? "text-white/70" : "text-baume-burgundyDark/85"}`}
				style={rise(0.1)}
			>
				{slide.tag}
			</p>
			<Title
				className={`font-editorial text-[38px] md:text-[54px] xl:text-[68px] leading-[1.03] whitespace-pre-line ${dark ? "text-white" : "text-baume-burgundyDark"}`}
				style={rise(0.18)}
			>
				{slide.title}
			</Title>
			<p
				className={`mt-5 text-[16px] md:text-[18px] leading-[28px] max-w-[520px] ${dark ? "text-white/80" : "text-baume-burgundyDark/80"}`}
				style={rise(0.26)}
			>
				{slide.sub}
			</p>
			<div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3" style={rise(0.34)}>
				{ghost ? (
					<>
						<span className="h-[3.25rem]" />
						<span className="h-[3.25rem] sm:hidden" />
					</>
				) : (
					<>
						<Link
							to={slide.cta.to}
							className={`group inline-flex items-center gap-2 h-[3.25rem] px-8 rounded-full font-semibold text-[15px] transition-colors shadow-lg ${dark ? "bg-white text-baume-burgundy hover:bg-baume-ivory" : "bg-baume-burgundy text-white hover:bg-baume-burgundyDark"}`}
						>
							{slide.cta.label}
							<ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
						</Link>
						<Link
							to={slide.ctaSecondary.to}
							className={`inline-flex items-center gap-2 h-[3.25rem] px-8 rounded-full border font-semibold text-[15px] transition-colors ${dark ? "border-white/50 text-white hover:bg-white/10" : "border-baume-burgundy/50 text-baume-burgundyDark hover:bg-baume-burgundy/5"}`}
						>
							{slide.ctaSecondary.label}
						</Link>
					</>
				)}
			</div>
		</>
	);
}

export default function Hero() {
	const [idx, setIdx] = useState(0);
	const [seen, setSeen] = useState([0]);
	const [stopped, setStopped] = useState(prefersReducedMotion);
	const [held, setHeld] = useState(false);
	const root = useRef(null);

	const show = (next) => setIdx((next + SLIDES.length) % SLIDES.length);

	// Lecture automatique, suspendue sur un bouton, au clavier et onglet masqué.
	useEffect(() => {
		if (stopped || held) return undefined;
		const timer = setInterval(() => {
			if (!document.hidden) setIdx((i) => (i + 1) % SLIDES.length);
		}, DELAY);
		return () => clearInterval(timer);
	}, [stopped, held, idx]);

	// Les photos se chargent une par une, juste avant d'être montrées.
	useEffect(() => {
		const next = (idx + 1) % SLIDES.length;
		const timer = setTimeout(
			() => setSeen((list) => (list.includes(next) ? list : [...list, next])),
			1500,
		);
		setSeen((list) => (list.includes(idx) ? list : [...list, idx]));
		return () => clearTimeout(timer);
	}, [idx]);

	const onPointerMove = (event) => {
		if (event.pointerType !== "mouse" || !hasFinePointer() || prefersReducedMotion()) return;
		const box = root.current.getBoundingClientRect();
		root.current.style.setProperty("--px", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
		root.current.style.setProperty("--py", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
	};

	const slide = SLIDES[idx];
	const dark = slide.tone === "dark";
	const control = dark
		? "bg-white/10 hover:bg-white/25 border-white/30 text-white"
		: "bg-baume-burgundy/5 hover:bg-baume-burgundy/15 border-baume-burgundy/30 text-baume-burgundyDark";

	return (
		<section
			ref={root}
			data-testid="hero"
			aria-roledescription="carrousel"
			aria-label="À la une"
			onPointerMove={onPointerMove}
			onPointerOver={(e) => e.pointerType === "mouse" && setHeld(Boolean(e.target.closest("a, button")))}
			onPointerLeave={() => setHeld(false)}
			onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
			onBlur={() => setHeld(false)}
			className={`relative w-full overflow-hidden transition-colors duration-700 ${slide.background}`}
		>
			<div className="baume-container !max-w-[1360px] grid lg:grid-cols-[1.1fr_1fr] items-center gap-10 lg:gap-14 pt-10 pb-24 lg:pt-12 lg:min-h-[min(860px,calc(100svh-88px))]">
				{/* Textes : les versions invisibles réservent la hauteur de la plus longue. */}
				<div className="grid order-2 lg:order-1">
					{SLIDES.map((s) => (
						<div key={s.id} aria-hidden="true" className="invisible [grid-area:1/1]">
							<SlideText slide={s} ghost />
						</div>
					))}
					<TrackedBanner
						key={slide.id}
						id={slide.id}
						label={`Carrousel accueil — ${slide.tag}`}
						className="[grid-area:1/1] self-center"
					>
						<SlideText slide={slide} />
					</TrackedBanner>
				</div>

				{/* Photo en forme organique et autocollants, avec profondeur à la souris. */}
				<div className="order-1 lg:order-2 mx-auto w-full max-w-[290px] sm:max-w-[380px] lg:max-w-[540px]">
					<div className="hero-stage relative">
						<ShapedFrame shape={slide.shape} className="hero-photo w-full aspect-square">
							{SLIDES.map((s, i) =>
								seen.includes(i) ? (
									<img
										key={s.id}
										src={photo(s.image, 900)}
										srcSet={[480, 720, 1080].map((w) => `${photo(s.image, w)} ${w}w`).join(", ")}
										sizes="(min-width: 1024px) 540px, (min-width: 640px) 380px, 290px"
										alt={i === idx ? s.tag : ""}
										fetchPriority={i === 0 ? "high" : "auto"}
										className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ${i === idx ? "opacity-100 scale-100" : "opacity-0 scale-110"}`}
									/>
								) : null,
							)}
						</ShapedFrame>
						<div key={`stickers-${slide.id}`} className="hero-stickers absolute inset-0">
							<Sticker
								tone={slide.stickers[0].tone}
								angle={-11}
								delay={350}
								className="-left-4 lg:-left-12 top-[8%] h-24 w-28 lg:h-32 lg:w-40 text-[17px] lg:text-[25px]"
							>
								{slide.stickers[0].text}
							</Sticker>
							<Sticker
								tone={slide.stickers[1].tone}
								shape="goutte"
								angle={9}
								delay={500}
								className="-right-3 lg:-right-4 bottom-[6%] h-20 w-32 lg:h-28 lg:w-44 text-[15px] lg:text-[21px]"
							>
								{slide.stickers[1].text}
							</Sticker>
						</div>
					</div>
				</div>
			</div>

			{/* Commandes */}
			<div className="absolute bottom-6 inset-x-0">
				<div className="baume-container !max-w-[1360px] flex items-center gap-2">
					<button type="button" onClick={() => show(idx - 1)} aria-label="Diapositive précédente" className={`h-11 w-11 rounded-full border inline-flex items-center justify-center transition-colors ${control}`}>
						<ChevronLeft className="h-5 w-5" />
					</button>
					<button type="button" onClick={() => show(idx + 1)} aria-label="Diapositive suivante" className={`h-11 w-11 rounded-full border inline-flex items-center justify-center transition-colors ${control}`}>
						<ChevronRight className="h-5 w-5" />
					</button>
					<button type="button" onClick={() => setStopped((v) => !v)} aria-label={stopped ? "Lancer le défilement" : "Arrêter le défilement"} className={`h-11 w-11 rounded-full border inline-flex items-center justify-center transition-colors ${control}`}>
						{stopped ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
					</button>
					<div className="ml-2 flex items-center">
						{SLIDES.map((s, i) => (
							<button
								key={s.id}
								type="button"
								onClick={() => show(i)}
								aria-label={`Diapositive ${i + 1} : ${s.tag}`}
								aria-current={i === idx || undefined}
								className="h-11 px-1.5 inline-flex items-center"
							>
								<span className={`block h-2 rounded-full transition-all duration-300 ${dark ? "bg-white" : "bg-baume-burgundyDark"} ${i === idx ? "w-7" : "w-2 opacity-40"}`} />
							</button>
						))}
					</div>
				</div>
			</div>

			<style>{`
        @keyframes heroRise { from { opacity: 0; transform: translateY(26px); } }
        .hero-stage { perspective: 1100px; }
        .hero-photo {
          transform: rotateX(calc(var(--py, 0) * -9deg)) rotateY(calc(var(--px, 0) * 9deg));
          transition: transform 0.4s ease-out;
        }
        .hero-stickers {
          transform: translate(calc(var(--px, 0) * 34px), calc(var(--py, 0) * 26px));
          transition: transform 0.4s ease-out;
        }
        @media (prefers-reduced-motion: reduce) {
          [data-testid="hero"] * { animation: none !important; transition: none !important; }
        }
      `}</style>
		</section>
	);
}
