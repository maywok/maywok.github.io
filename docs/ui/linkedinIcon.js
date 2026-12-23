import { createCardMotion } from '../core/cardMotion.js';

export async function createLinkedinIcon(app, world, options = {}) {
	const {
		url = 'https://www.linkedin.com/',
		frozenJsonUrl = './assets/spritesheet/json/linkedin.json',
		hoverJsonUrl = './assets/spritesheet/json/hoverlinkedin.json',
		frozenImageUrl = './assets/spritesheet/linkedin.png',
		hoverImageUrl = './assets/spritesheet/hoverlinkedin.png',
		backgroundWidth: initialBackgroundWidth = 56,
		backgroundHeight: initialBackgroundHeight = 56,
		margin = 24,
		animationSpeed = 0.12,
		scale = 1.0,
		parallaxOffset = 6,
		tiltAmount = 0.12,
		screenScale = 1,
		label = 'LinkedIn',
		pixelFont = '"Share Tech Mono", Minecraft, monospace',
		panelFill = 0x0c1c3a,
		panelFillAlpha = 0.92,
		panelBorder = 0x62bbff,
		panelBorderAlpha = 0.94,
		dockScreenX = null,
		dockScreenY = null,
		iconWorldSize = null,
		onHoverChange = null,
	} = options;
	let backgroundWidth = initialBackgroundWidth;
	let backgroundHeight = initialBackgroundHeight;

	function extractFrameIndex(name) {
		const match = name.match(/(\d+)(?!.*\d)/);
		return match ? Number(match[1]) : 0;
	}

	function buildTextures(data, imageUrl) {
		const baseTexture = PIXI.BaseTexture.from(imageUrl);
		const frames = Object.entries(data.frames || {}).map(([name, value]) => ({
			name,
			frame: value.frame,
		}));
		frames.sort((a, b) => extractFrameIndex(a.name) - extractFrameIndex(b.name));
		return frames.map(({ frame }) => new PIXI.Texture(
			baseTexture,
			new PIXI.Rectangle(frame.x, frame.y, frame.w, frame.h),
		));
	}

	const [frozenData, hoverData] = await Promise.all([
		fetch(frozenJsonUrl).then((r) => r.json()),
		fetch(hoverJsonUrl).then((r) => r.json()),
	]);
	await PIXI.Assets.load([frozenImageUrl, hoverImageUrl]);

	const frozenTextures = buildTextures(frozenData, frozenImageUrl);
	const hoverTextures = buildTextures(hoverData, hoverImageUrl);
	const frozenSprite = new PIXI.AnimatedSprite(frozenTextures);
	const hoverSprite = new PIXI.AnimatedSprite(hoverTextures);
	frozenSprite.anchor.set(0.5);
	hoverSprite.anchor.set(0.5);
	frozenSprite.animationSpeed = animationSpeed;
	hoverSprite.animationSpeed = animationSpeed;
	const baseTextureWidth = frozenTextures?.[0]?.width || frozenSprite.width || 1;
	const baseTextureHeight = frozenTextures?.[0]?.height || frozenSprite.height || 1;
	const fitLinkedinSprites = () => {
		const targetSize = Math.min(backgroundWidth, backgroundHeight) * 0.78;
		const scaleFactor = targetSize / Math.max(baseTextureWidth, baseTextureHeight);
		frozenSprite.scale.set(scaleFactor);
		hoverSprite.scale.set(scaleFactor);
	};
	fitLinkedinSprites();
	frozenSprite.play();
	hoverSprite.visible = false;
	hoverSprite.stop();

	const container = new PIXI.Container();
	const panel = new PIXI.Graphics();
	const panelBorderGraphic = new PIXI.Graphics();
	const linkOrnament = new PIXI.Graphics();
	const labelText = new PIXI.Text(label, {
		fontFamily: pixelFont,
		fontSize: 12,
		fill: 0xffffff,
		align: 'center',
		letterSpacing: 1,
	});
	labelText.anchor.set(0.5, 0);

	function drawPanel() {
		const radius = Math.max(6, Math.round(Math.min(backgroundWidth, backgroundHeight) * 0.18));
		panel.clear();
		panel.beginFill(panelFill, panelFillAlpha);
		panel.drawRoundedRect(-backgroundWidth / 2, -backgroundHeight / 2, backgroundWidth, backgroundHeight, radius);
		panel.endFill();
		panelBorderGraphic.clear();
		panelBorderGraphic.lineStyle(1.5, panelBorder, panelBorderAlpha);
		panelBorderGraphic.drawRoundedRect(-backgroundWidth / 2 + 1, -backgroundHeight / 2 + 1, backgroundWidth - 2, backgroundHeight - 2, Math.max(4, radius - 2));
		labelText.style.fontSize = Math.max(10, Math.round(backgroundWidth * 0.18));
		labelText.position.set(0, backgroundHeight / 2 + 8);
	}

	function syncIconSize() {
		const nextSize = typeof iconWorldSize === 'function' ? iconWorldSize() : iconWorldSize;
		if (!Number.isFinite(nextSize) || nextSize <= 0) return;
		if (Math.abs(nextSize - backgroundWidth) < 0.05 && Math.abs(nextSize - backgroundHeight) < 0.05) return;
		backgroundWidth = nextSize;
		backgroundHeight = nextSize;
		drawPanel();
		fitLinkedinSprites();
		container.hitArea = new PIXI.Rectangle(
			-backgroundWidth / 2,
			-backgroundHeight / 2,
			backgroundWidth,
			backgroundHeight + 22,
		);
		state.radius = Math.max(backgroundWidth, backgroundHeight) * 0.5;
		state.radiusScaled = state.radius * (container.scale?.x ?? 1);
	}

	function drawLinkOrnament(time = 0, intensity = 0.5) {
		const pulse = 0.7 + 0.3 * Math.sin(time * 3.2);
		const color = 0x9ad8ff;
		const leftX = -backgroundWidth * 0.28;
		const rightX = backgroundWidth * 0.28;
		const y = -backgroundHeight * 0.26;
		linkOrnament.clear();
		linkOrnament.lineStyle(1.6, color, 0.72 + 0.2 * intensity);
		linkOrnament.moveTo(leftX + 3, y + 2);
		linkOrnament.lineTo(rightX - 3, y - 2);
		linkOrnament.beginFill(color, 0.8 + 0.18 * pulse);
		linkOrnament.drawCircle(leftX, y, 3 + intensity * 1.2);
		linkOrnament.drawCircle(rightX, y, 3 + intensity * 1.2);
		linkOrnament.endFill();
	}
	drawPanel();
	drawLinkOrnament(0, 0.5);

	const faceLayer = new PIXI.Container();
	faceLayer.addChild(linkOrnament, frozenSprite, hoverSprite);
	container.addChild(panel, panelBorderGraphic, faceLayer, labelText);
	container.scale.set(scale);
	const motionLayers = [
		{ target: frozenSprite, strength: parallaxOffset * 0.55 },
		{ target: hoverSprite, strength: parallaxOffset },
		{ target: linkOrnament, strength: parallaxOffset * 0.65 },
	];
	const cardMotion = createCardMotion(container, {
		width: backgroundWidth,
		height: backgroundHeight,
		tiltAmount,
		tiltTarget: faceLayer,
		layers: motionLayers,
	});

	const state = {
		hovered: false,
		base: { x: 0, y: 0 },
		free: { x: 0, y: 0 },
		currentScale: scale,
		phase: Math.random() * 6.28,
		dragEnabled: false,
		dragging: false,
		grabbed: false,
		grabOffset: { x: 0, y: 0 },
		dragOffset: { x: 0, y: 0 },
		vx: 0,
		vy: 0,
		angle: 0,
		angVel: 0,
		lastDragTime: 0,
		radius: Math.max(backgroundWidth, backgroundHeight) * 0.5,
		radiusScaled: Math.max(backgroundWidth, backgroundHeight) * 0.5,
		mouseProvider: null,
		lastMouse: null,
		mouseVel: { x: 0, y: 0 },
		tennisScaleOverride: null,
	};
	const PHYSICS = {
		gravity: 1400,
		airDamp: 0.992,
		bounce: 0.35,
		floorFriction: 0.88,
		margin: 16,
		mousePushRadius: 26,
		mousePushForce: 9000,
		mouseGrabRadius: 34,
	};
	const SPIN = {
		damp: 0.985,
		grabTorque: 0.00032,
		max: 14,
		upright: 0,
		groundRoll: 0.018,
	};
	const screenToWorldX = (screenX) => {
		const cx = app.renderer.width / 2;
		return (screenX - cx) / screenScale + cx;
	};
	const screenToWorldY = (screenY) => {
		const cy = app.renderer.height / 2;
		return (screenY - cy) / screenScale + cy;
	};

	container.eventMode = 'static';
	container.cursor = 'pointer';
	container.on('pointerover', () => {
		if (state.dragEnabled) return;
		state.hovered = true;
		onHoverChange?.({ hovered: true, key: 'LinkedIn', container });
		frozenSprite.visible = false;
		hoverSprite.visible = true;
		hoverSprite.gotoAndPlay(0);
	});
	container.on('pointermove', (event) => {
		if (state.dragEnabled) return;
		if (!hoverSprite.visible) return;
		cardMotion.onPointerMove(event);
	});
	container.on('pointerout', () => {
		state.hovered = false;
		onHoverChange?.({ hovered: false, key: 'LinkedIn', container });
		hoverSprite.stop();
		hoverSprite.visible = false;
		frozenSprite.visible = true;
		frozenSprite.play();
		cardMotion.reset();
	});
	container.on('pointertap', () => {
		if (state.dragEnabled) return;
		window.open(url, '_blank', 'noopener');
	});
	container.on('pointerdown', (event) => {
		if (!state.dragEnabled) return;
		const pos = event.getLocalPosition(world);
		state.dragging = true;
		state.dragOffset.x = container.position.x - pos.x;
		state.dragOffset.y = container.position.y - pos.y;
		state.lastDragTime = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
	});

	function layout(snap = true) {
		syncIconSize();
		const bounds = container.getLocalBounds();
		const w = bounds.width * container.scale.x;
		const h = bounds.height * container.scale.y;
		const resolvedDockX = typeof dockScreenX === 'function' ? dockScreenX() : dockScreenX;
		const resolvedDockY = typeof dockScreenY === 'function' ? dockScreenY() : dockScreenY;
		const screenX = (resolvedDockX != null) ? resolvedDockX : (app.renderer.width - margin - w / 2);
		const screenY = (resolvedDockY != null) ? resolvedDockY : (app.renderer.height - margin - h / 2);
		const cx = app.renderer.width / 2;
		const cy = app.renderer.height / 2;
		const worldX = (screenX - cx) / screenScale + cx;
		const worldY = (screenY - cy) / screenScale + cy;
		state.base.x = worldX;
		state.base.y = worldY;
		if (!state.dragEnabled && snap) {
			state.free.x = worldX;
			state.free.y = worldY;
		}
		if (snap) container.position.set(worldX, worldY);
	}

	world.addChild(container);
	layout();
	if (app?.stage) {
		if (!app.stage.eventMode || app.stage.eventMode === 'none') {
			app.stage.eventMode = 'static';
		}
		if (!app.stage.hitArea) {
			app.stage.hitArea = app.screen;
		}
		app.stage.on('pointermove', (event) => {
			if (!state.dragEnabled || !state.dragging) return;
			const pos = event.getLocalPosition(world);
			const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
			const nextX = pos.x + state.dragOffset.x;
			const nextY = pos.y + state.dragOffset.y;
			if (state.lastDragTime) {
				const dt = Math.max(0.001, (now - state.lastDragTime) / 1000);
				state.vx = (nextX - container.position.x) / dt;
				state.vy = (nextY - container.position.y) / dt;
				const torque = (state.dragOffset.x * state.vy - state.dragOffset.y * state.vx);
				state.angVel += torque * SPIN.grabTorque;
			}
			state.lastDragTime = now;
			container.position.set(nextX, nextY);
			state.free.x = container.position.x;
			state.free.y = container.position.y;
		});
		app.stage.on('pointerup', () => {
			if (state.dragging) {
				state.free.x = container.position.x;
				state.free.y = container.position.y;
			}
			state.dragging = false;
		});
		app.stage.on('pointerupoutside', () => {
			if (state.dragging) {
				state.free.x = container.position.x;
				state.free.y = container.position.y;
			}
			state.dragging = false;
		});
	}
	app.ticker.add((dt) => {
		cardMotion.update();
		drawLinkOrnament(app.ticker.lastTime * 0.001, state.hovered ? 1 : 0.45);
		const forcedScale = Number.isFinite(state.tennisScaleOverride) ? state.tennisScaleOverride : null;
		const targetScale = forcedScale ?? (state.hovered ? scale * 1.08 : scale);
		state.currentScale += (targetScale - state.currentScale) * 0.18 * dt;
		container.scale.set(state.currentScale);
		state.radiusScaled = state.radius * state.currentScale;
		const popOut = state.hovered ? 4 / screenScale : 0;
		const minX = screenToWorldX(PHYSICS.margin);
		const maxX = screenToWorldX(app.renderer.width - PHYSICS.margin);
		const topMarginPx = state.dragEnabled ? 0 : PHYSICS.margin;
		const minY = screenToWorldY(topMarginPx);
		const maxY = screenToWorldY(app.renderer.height - PHYSICS.margin);
		const minBoundX = minX + state.radiusScaled;
		const maxBoundX = maxX - state.radiusScaled;
		const minBoundY = minY + state.radiusScaled;
		const maxBoundY = maxY - state.radiusScaled;
		const mouse = state.mouseProvider?.();
		const dtSeconds = dt / 60;
		if (mouse) {
			if (state.lastMouse && dtSeconds > 0) {
				state.mouseVel = {
					x: (mouse.x - state.lastMouse.x) / dtSeconds,
					y: (mouse.y - state.lastMouse.y) / dtSeconds,
				};
			}
			state.lastMouse = { x: mouse.x, y: mouse.y };
		}
		if (!mouse?.down) {
			state.grabbed = false;
			if (state.dragging) {
				state.dragging = false;
				state.lastDragTime = 0;
			}
		}
		if (!state.dragEnabled) {
			const bob = Math.sin(app.ticker.lastTime * 0.003 + state.phase) * (3 / screenScale);
			const targetX = state.base.x;
			const targetY = state.base.y - popOut + bob;
			container.position.x += (targetX - container.position.x) * 0.12 * dt;
			container.position.y += (targetY - container.position.y) * 0.12 * dt;
			state.angVel = 0;
			state.angle += (0 - state.angle) * 0.2 * dt;
			container.rotation = state.angle;
		} else if (mouse?.down) {
			const dx = container.position.x - mouse.x;
			const dy = container.position.y - mouse.y;
			const dist = Math.hypot(dx, dy) || 1;
			const grabR = screenToWorldX(PHYSICS.mouseGrabRadius) - screenToWorldX(0);
			if (state.grabbed || dist < grabR) {
				if (!state.grabbed) {
					state.grabbed = true;
					state.grabOffset.x = container.position.x - mouse.x;
					state.grabOffset.y = container.position.y - mouse.y;
				}
				state.vx = state.mouseVel.x;
				state.vy = state.mouseVel.y;
				const torque = (state.grabOffset.x * state.mouseVel.y - state.grabOffset.y * state.mouseVel.x);
				state.angVel += torque * SPIN.grabTorque;
				container.position.x = mouse.x + state.grabOffset.x;
				container.position.y = mouse.y + state.grabOffset.y;
			}
		}
		if (state.dragEnabled && (state.dragging || state.grabbed)) {
			state.angVel += (-state.angle) * SPIN.upright * dtSeconds;
		}
		if (state.dragEnabled && !state.dragging && !state.grabbed) {
			if (mouse) {
				const dx = container.position.x - mouse.x;
				const dy = container.position.y - mouse.y;
				const dist = Math.hypot(dx, dy) || 1;
				const mouseR = screenToWorldX(PHYSICS.mousePushRadius) - screenToWorldX(0);
				if (dist < mouseR) {
					const push = (1 - dist / mouseR) * PHYSICS.mousePushForce;
					state.vx += (dx / dist) * push * (dt / 60);
					state.vy += (dy / dist) * push * (dt / 60);
				}
			}
			state.vy += PHYSICS.gravity * (dt / 60);
			state.vx *= PHYSICS.airDamp;
			state.vy *= PHYSICS.airDamp;
			container.position.x += state.vx * (dt / 60);
			container.position.y += state.vy * (dt / 60);
			if (container.position.x < minBoundX) {
				container.position.x = minBoundX;
				state.vx *= -PHYSICS.bounce;
				if (Math.abs(state.vx) < 18) state.vx = 0;
			}
			if (container.position.x > maxBoundX) {
				container.position.x = maxBoundX;
				state.vx *= -PHYSICS.bounce;
				if (Math.abs(state.vx) < 18) state.vx = 0;
			}
			if (container.position.y < minBoundY) {
				container.position.y = minBoundY;
				state.vy *= -PHYSICS.bounce;
				if (Math.abs(state.vy) < 18) state.vy = 0;
			}
			if (container.position.y > maxBoundY) {
				container.position.y = maxBoundY;
				if (state.vy > 0) state.vy = 0;
				state.vx *= PHYSICS.floorFriction;
				state.angVel += state.vx * (SPIN.groundRoll * 0.35);
				state.angVel *= Math.pow(0.82, dtSeconds * 60);
				if (Math.abs(state.vx) < 20) {
					state.vx = 0;
					state.angVel *= Math.pow(0.76, dtSeconds * 60);
					if (Math.abs(state.angVel) < 0.02) state.angVel = 0;
				}
				const floorMinX = minBoundX;
				const floorMaxX = maxBoundX;
				if (container.position.x < floorMinX) {
					container.position.x = floorMinX;
					if (state.vx < 0) {
						state.vx *= -PHYSICS.bounce;
						if (Math.abs(state.vx) < 18) state.vx = 0;
					}
				}
				if (container.position.x > floorMaxX) {
					container.position.x = floorMaxX;
					if (state.vx > 0) {
						state.vx *= -PHYSICS.bounce;
						if (Math.abs(state.vx) < 18) state.vx = 0;
					}
				}
				if (Math.abs(state.vx) < 8 && Math.abs(state.vy) < 8 && Math.abs(state.angVel) < 0.08) {
					state.vx = 0;
					state.vy = 0;
					state.angVel = 0;
				}
			}
		}
		if (state.dragEnabled) {
			state.angVel *= Math.pow(SPIN.damp, dtSeconds * 60);
			state.angVel = Math.max(-SPIN.max, Math.min(SPIN.max, state.angVel));
			state.angle += state.angVel * dtSeconds;
			container.rotation = state.angle;
		}
	});

	function setDragEnabled(enabled, options = {}) {
		const wasHovered = state.hovered;
		state.dragEnabled = Boolean(enabled);
		const preserveMomentum = Boolean(options?.preserveMomentum);
		if (!state.dragEnabled) state.dragging = false;
		if (!preserveMomentum) {
			state.vx = 0;
			state.vy = 0;
			state.angVel = 0;
			state.angle = 0;
			container.rotation = 0;
		}
		state.lastDragTime = 0;
		state.grabbed = false;
		state.hovered = false;
		hoverSprite.stop();
		hoverSprite.visible = false;
		frozenSprite.visible = true;
		frozenSprite.play();
		cardMotion.reset();
		if (wasHovered) onHoverChange?.({ hovered: false, key: 'LinkedIn', container });
		if (!state.dragEnabled) {
			state.free.x = state.base.x;
			state.free.y = state.base.y;
		}
		container.cursor = state.dragEnabled ? 'move' : 'pointer';
	}

	function setMouseProvider(provider) {
		state.mouseProvider = provider;
	}

	function getBody() {
		return { container, state };
	}

	return { container, layout, setDragEnabled, setMouseProvider, getBody };
}
