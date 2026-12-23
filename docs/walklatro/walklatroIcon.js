import { createCardMotion } from '../core/cardMotion.js';
import { createWalklatroOverlay } from './walklatroGame.js';

export async function createWalklatroIcon(app, world, options = {}) {
	const {
		backgroundWidth: initialBackgroundWidth = 56,
		backgroundHeight: initialBackgroundHeight = 56,
		margin = 24,
		scale = 1.0,
		parallaxOffset = 6,
		tiltAmount = 0.12,
		screenScale = 1,
		label = 'Walklatro',
		pixelFont = '"Share Tech Mono", Minecraft, monospace',
		panelFill = 0x1c1208,
		panelFillAlpha = 0.92,
		panelBorder = 0xf2c46f,
		panelBorderAlpha = 0.94,
		dockScreenX = null,
		dockScreenY = null,
		iconWorldSize = null,
		onHoverChange = null,
	} = options;
	let backgroundWidth = initialBackgroundWidth;
	let backgroundHeight = initialBackgroundHeight;

	const colors = {
		red: 0xff5667,
		green: 0x37ff7a,
		white: 0xf4f7ff,
		teal: 0x22f3c8,
		black: 0x06090d,
	};

	const container = new PIXI.Container();
	const panel = new PIXI.Graphics();
	const panelBorderGraphic = new PIXI.Graphics();
	const panelOrnament = new PIXI.Graphics();
	const labelText = new PIXI.Text(label, {
		fontFamily: pixelFont,
		fontSize: 12,
		fill: 0xffffff,
		align: 'center',
		letterSpacing: 1,
	});
	labelText.anchor.set(0.5, 0);

	const iconLayer = new PIXI.Container();

	const drawCard = (color, symbol, offsetX, offsetY) => {
		const card = new PIXI.Graphics();
		const w = backgroundWidth * 0.48;
		const h = backgroundHeight * 0.62;
		card.beginFill(colors.black, 1);
		card.lineStyle(2, color, 0.95);
		card.drawRoundedRect(-w / 2, -h / 2, w, h, 6);
		card.endFill();
		const rank = new PIXI.Text('A', {
			fontFamily: 'Minecraft, monospace',
			fontSize: Math.max(8, Math.round(w * 0.22)),
			fill: color,
		});
		rank.position.set(-w / 2 + 6, -h / 2 + 4);
		const suit = new PIXI.Text(symbol, {
			fontFamily: 'Minecraft, monospace',
			fontSize: Math.max(10, Math.round(w * 0.28)),
			fill: color,
		});
		suit.anchor.set(0.5);
		suit.position.set(0, 4);
		const footer = new PIXI.Text('A', {
			fontFamily: 'Minecraft, monospace',
			fontSize: Math.max(8, Math.round(w * 0.2)),
			fill: color,
		});
		footer.anchor.set(1, 1);
		footer.position.set(w / 2 - 6, h / 2 - 6);
		card.addChild(rank, suit, footer);
		card.position.set(offsetX, offsetY);
		return card;
	};

	let backCard = null;
	let frontCard = null;
	const rebuildCards = () => {
		iconLayer.removeChildren().forEach((child) => child.destroy({ children: true }));
		backCard = drawCard(colors.teal, '♦', -6, 4);
		frontCard = drawCard(colors.red, '♥', 6, -4);
		iconLayer.addChild(backCard, frontCard);
	};
	rebuildCards();

	const drawPanel = () => {
		const radius = Math.max(6, Math.round(Math.min(backgroundWidth, backgroundHeight) * 0.18));
		panel.clear();
		panel.beginFill(panelFill, panelFillAlpha);
		panel.drawRoundedRect(-backgroundWidth / 2, -backgroundHeight / 2, backgroundWidth, backgroundHeight, radius);
		panel.endFill();
		panelBorderGraphic.clear();
		panelBorderGraphic.lineStyle(1.5, panelBorder, panelBorderAlpha);
		panelBorderGraphic.drawRoundedRect(-backgroundWidth / 2 + 1, -backgroundHeight / 2 + 1, backgroundWidth - 2, backgroundHeight - 2, Math.max(4, radius - 2));
		panelOrnament.clear();
		panelOrnament.beginFill(0xf6dfad, 0.85);
		const pipOffsetX = backgroundWidth * 0.34;
		const pipOffsetY = backgroundHeight * 0.34;
		const pipSize = Math.max(2.5, backgroundWidth * 0.04);
		panelOrnament.drawCircle(-pipOffsetX, -pipOffsetY, pipSize);
		panelOrnament.drawCircle(pipOffsetX, -pipOffsetY, pipSize);
		panelOrnament.drawCircle(-pipOffsetX, pipOffsetY, pipSize);
		panelOrnament.drawCircle(pipOffsetX, pipOffsetY, pipSize);
		panelOrnament.endFill();
		labelText.style.fontSize = Math.max(9, Math.round(backgroundWidth * 0.18));
		labelText.position.set(0, backgroundHeight / 2 + 8);
	};

	const syncIconSize = () => {
		const nextSize = typeof iconWorldSize === 'function' ? iconWorldSize() : iconWorldSize;
		if (!Number.isFinite(nextSize) || nextSize <= 0) return;
		if (Math.abs(nextSize - backgroundWidth) < 0.05 && Math.abs(nextSize - backgroundHeight) < 0.05) return;
		backgroundWidth = nextSize;
		backgroundHeight = nextSize;
		drawPanel();
		rebuildCards();
		state.radius = Math.max(backgroundWidth, backgroundHeight) * 0.5;
		state.radiusScaled = state.radius * (container.scale?.x ?? 1);
	};

	drawPanel();
	container.addChild(panel, panelBorderGraphic, panelOrnament, iconLayer, labelText);
	container.scale.set(scale);

	const cardMotion = createCardMotion(container, {
		width: backgroundWidth,
		height: backgroundHeight,
		tiltAmount,
		tiltTarget: iconLayer,
		layers: [{ target: iconLayer, strength: parallaxOffset }],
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

	let gameOverlay = null;
	const ensureGameOverlay = () => {
		if (!gameOverlay) {
			gameOverlay = createWalklatroOverlay(app, world, { screenScale });
		}
		return gameOverlay;
	};

	container.eventMode = 'static';
	container.cursor = 'pointer';
	container.on('pointerover', () => {
		if (state.dragEnabled) return;
		state.hovered = true;
		onHoverChange?.({ hovered: true, key: 'Walklatro', container });
	});
	container.on('pointermove', (event) => {
		if (state.dragEnabled) return;
		if (!state.hovered) return;
		cardMotion.onPointerMove(event);
	});
	container.on('pointerout', () => {
		state.hovered = false;
		onHoverChange?.({ hovered: false, key: 'Walklatro', container });
		cardMotion.reset();
	});
	container.on('pointertap', () => {
		if (state.dragEnabled) return;
		ensureGameOverlay().open();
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
		cardMotion.reset();
		if (wasHovered) onHoverChange?.({ hovered: false, key: 'Walklatro', container });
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
