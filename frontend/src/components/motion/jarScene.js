import {
	AmbientLight,
	CanvasTexture,
	Color,
	CylinderGeometry,
	DirectionalLight,
	Group,
	LatheGeometry,
	Mesh,
	MeshPhysicalMaterial,
	MeshStandardMaterial,
	PerspectiveCamera,
	PMREMGenerator,
	Scene,
	SphereGeometry,
	SRGBColorSpace,
	Vector2,
	WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { LOGO_PATH } from "../BaumeLogo";

const curve = (points) => points.map(([x, y]) => new Vector2(x, y));

function logoTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 2048;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#f7f3ee";
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	ctx.fillStyle = "#3d2a2a";
	const logo = new Path2D(LOGO_PATH);
	// Logo répété deux fois : il revient de face à chaque demi-tour.
	[0.25, 0.75].forEach((center) => {
		ctx.save();
		ctx.translate(canvas.width * center - 266, 256 - 55);
		ctx.scale(1.35, 1.35);
		ctx.fill(logo, "evenodd");
		ctx.restore();
	});
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	texture.anisotropy = 4;
	return texture;
}

export function mountJar(host, { still = false } = {}) {
	const renderer = new WebGLRenderer({ antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
	renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
	host.appendChild(renderer.domElement);

	const scene = new Scene();
	const pmrem = new PMREMGenerator(renderer);
	const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
	pmrem.dispose();
	scene.environment = environment;
	scene.environmentIntensity = 0.38;
	const camera = new PerspectiveCamera(30, 1, 0.1, 50);
	camera.position.set(0, 1.5, 8.4);
	camera.lookAt(0, 0.1, 0);
	const key = new DirectionalLight(0xfff1e6, 1.35);
	key.position.set(4, 5, 3);
	scene.add(key, new AmbientLight(0xffffff, 0.12));

	const label = logoTexture();
	const ceramic = new MeshPhysicalMaterial({ color: 0xf7f3ee, roughness: 0.35, clearcoat: 0.5 });
	const printed = new MeshPhysicalMaterial({ map: label, roughness: 0.35, clearcoat: 0.5 });
	const wood = new MeshStandardMaterial({ color: 0xb5866b, roughness: 0.55 });
	const cream = new MeshPhysicalMaterial({ color: 0xead2c4, roughness: 0.4, clearcoat: 0.6 });
	const pearl = new MeshPhysicalMaterial({ color: new Color(0xd3b1a0), roughness: 0.2, clearcoat: 1 });

	const jar = new Group();
	const wall = new Mesh(new CylinderGeometry(1.4, 1.4, 0.9, 96, 1, true), printed);
	wall.rotation.y = -Math.PI / 2; // logo de face
	const base = new Mesh(
		new LatheGeometry(curve([[0, -0.75], [1.15, -0.75], [1.3, -0.71], [1.38, -0.6], [1.4, -0.45]]), 96),
		ceramic,
	);
	const rim = new Mesh(
		new LatheGeometry(curve([[1.4, 0.45], [1.38, 0.55], [1.3, 0.62], [1.2, 0.62], [1.16, 0.56], [1.16, 0.3]]), 96),
		ceramic,
	);
	const balm = new Mesh(
		new LatheGeometry(curve([[1.17, 0.4], [0.95, 0.46], [0.7, 0.42], [0.45, 0.5], [0.2, 0.62], [0, 0.72]].reverse()), 96),
		cream,
	);
	const lid = new Mesh(
		new LatheGeometry(curve([[0, -0.16], [1.36, -0.16], [1.43, -0.11], [1.44, 0.1], [1.38, 0.17], [0, 0.19]]), 96),
		wood,
	);
	[base, rim, balm, lid].forEach((m) => { m.material.side = 2; });
	jar.add(wall, base, rim, balm, lid);

	const pearls = [
		[-2.35, 0.75, -0.3, 0.2],
		[2.3, 1.05, -0.5, 0.28],
		[2.05, -0.65, 0.6, 0.14],
		[-1.95, -0.7, 0.7, 0.12],
		[-1.55, 1.75, -0.9, 0.13],
	].map(([x, y, z, r]) => {
		const mesh = new Mesh(new SphereGeometry(r, 32, 32), pearl);
		mesh.position.set(x, y, z);
		mesh.userData.y = y;
		return mesh;
	});
	scene.add(jar, ...pearls);

	const pointer = { x: 0, y: 0 };
	let open = still ? 0.7 : 0;
	let spin = 0;
	let frame = 0;
	let last = 0;

	const draw = (time) => {
		jar.rotation.set(0.12 + pointer.y * 0.12, spin + pointer.x * 0.35, 0);
		jar.position.y = -0.25 + Math.sin(time * 0.9) * 0.06;
		lid.position.set(open * 0.55, 0.78 + open * 0.95, 0);
		lid.rotation.set(0, 0, -open * 0.38);
		pearls.forEach((p, i) => {
			p.position.y = p.userData.y + Math.sin(time * 0.8 + i * 1.7) * 0.14;
		});
		renderer.render(scene, camera);
	};

	const resize = () => {
		const { clientWidth: w, clientHeight: h } = host;
		if (!w || !h) return;
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
		draw(last / 1000);
	};

	const loop = (now) => {
		const dt = Math.min(0.05, (now - (last || now)) / 1000);
		last = now;
		// Le logo reste lisible : le pot se balance au lieu de tourner sans fin.
		spin = Math.sin(now * 0.00045) * 0.55;
		// Le couvercle se soulève à mesure que la section remonte dans l'écran.
		const box = host.getBoundingClientRect();
		const progress = 1 - (box.top + box.height / 2) / window.innerHeight;
		const target = Math.min(1, Math.max(0, (progress - 0.2) / 0.35));
		open += (target - open) * Math.min(1, dt * 5);
		draw(now / 1000);
		frame = requestAnimationFrame(loop);
	};

	const onPointer = (event) => {
		pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
		pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
	};
	const sizeObserver = new ResizeObserver(resize);
	sizeObserver.observe(host);

	// L'animation est à l'arrêt dès que le pot sort de l'écran.
	const viewObserver = new IntersectionObserver(([entry]) => {
		cancelAnimationFrame(frame);
		last = 0;
		if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop);
	});
	viewObserver.observe(host);
	if (!still) window.addEventListener("pointermove", onPointer, { passive: true });

	return function dispose() {
		cancelAnimationFrame(frame);
		sizeObserver.disconnect();
		viewObserver.disconnect();
		window.removeEventListener("pointermove", onPointer);
		scene.traverse((o) => o.geometry?.dispose());
		[ceramic, printed, wood, cream, pearl].forEach((m) => m.dispose());
		label.dispose();
		environment.dispose();
		renderer.dispose();
		renderer.forceContextLoss();
		renderer.domElement.remove();
	};
}
