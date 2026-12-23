export function redrawLivingRoomDotsView(options = {}) {
	const {
		dotNodes = [],
		livingRoomSlideIndex = 0,
		getActiveAccentColor = () => 0x6ec6f7,
		tintColor = (color) => color,
	} = options;
	const accent = getActiveAccentColor();
	const activeColor = tintColor(accent, 1.22);
	const inactiveColor = tintColor(accent, 0.5);
	const ringColor = tintColor(accent, 1.45);
	for (let i = 0; i < dotNodes.length; i++) {
		const dot = dotNodes[i];
		const active = i === livingRoomSlideIndex;
		dot.clear();
		dot.beginFill(active ? activeColor : inactiveColor, active ? 0.96 : (0.45 + dot.__hover * 0.35));
		dot.drawCircle(0, 0, active ? 4.1 : 3.1);
		dot.endFill();
		if (active) {
			dot.lineStyle(1, ringColor, 0.9);
			dot.drawCircle(0, 0, 6);
		}
	}
}

export function rebuildLivingRoomDotsView(options = {}) {
	const {
		PIXI,
		tvSlideDotNav,
		destroyContainerChildren,
		getSlidesForProject,
		getActiveProject,
		onDotSelected = () => {},
		onRedraw = () => {},
	} = options;

	destroyContainerChildren(tvSlideDotNav);
	const dotNodes = [];
	const slides = getSlidesForProject(getActiveProject());
	const count = slides.length;
	if (!count) return dotNodes;
	const spacing = 15;
	const totalW = (count - 1) * spacing;
	for (let i = 0; i < count; i++) {
		const dot = new PIXI.Graphics();
		dot.position.set(i * spacing - totalW * 0.5, 0);
		dot.eventMode = 'static';
		dot.cursor = 'pointer';
		dot.__hover = 0;
		dot.on('pointerover', () => {
			dot.__hover = 1;
			onRedraw();
		});
		dot.on('pointerout', () => {
			dot.__hover = 0;
			onRedraw();
		});
		dot.on('pointertap', () => {
			onDotSelected(i);
		});
		tvSlideDotNav.addChild(dot);
		dotNodes.push(dot);
	}
	return dotNodes;
}

function traceFolderTabArch(gfx, totalW, topY, bottomY, shoulder) {
	const s = Math.min(shoulder, totalW * 0.34);
	gfx.moveTo(0, bottomY);
	gfx.bezierCurveTo(
		s * 0.42, bottomY,
		s * 0.32, topY,
		s, topY,
	);
	gfx.lineTo(totalW - s, topY);
	gfx.bezierCurveTo(
		totalW - s * 0.32, topY,
		totalW - s * 0.42, bottomY,
		totalW, bottomY,
	);
}

export function redrawLivingRoomSectionTabsView(options = {}) {
	const {
		tabNodes = [],
		activeIndex = 0,
		getActiveAccentColor = () => 0x6ec6f7,
		tintColor = (color) => color,
	} = options;
	const accent = getActiveAccentColor();
	const activeFill = tintColor(accent, 0.5);
	const activeBorder = tintColor(accent, 1.55);
	const activeGlowOuter = tintColor(accent, 1.15);
	const activeGlowInner = tintColor(accent, 1.45);
	const activeTopSheen = tintColor(accent, 1.75);
	const hoverBorder = tintColor(accent, 0.85);
	const inactiveBorder = tintColor(accent, 0.38);
	const baselineColor = tintColor(accent, 0.55);

	for (let i = 0; i < tabNodes.length; i++) {
		const entry = tabNodes[i];
		if (!entry?.bg || !entry?.label) continue;
		if (entry.isBaseline) {
			entry.bg.clear();
			entry.bg.lineStyle(1, baselineColor, 0.42);
			entry.bg.moveTo(-entry.halfSpan, 0);
			entry.bg.lineTo(entry.halfSpan, 0);
			continue;
		}
		const active = entry.index === activeIndex;
		const hovered = Boolean(entry.hovered) && !active;
		const w = entry.width;
		const h = entry.height;
		const shoulder = entry.shoulder;
		const inactiveDrop = entry.inactiveDrop;
		const rowBaseZ = entry.rowIndex * 10;
		const topY = active ? 0 : (hovered ? Math.max(1, inactiveDrop - 1.5) : inactiveDrop);

		entry.bg.clear();
		if (active) {
			entry.node.zIndex = rowBaseZ + 8;

			// Soft multi-pass outer glow behind the active folder tab.
			entry.bg.lineStyle(9, activeGlowOuter, 0.14);
			traceFolderTabArch(entry.bg, w, topY, h, shoulder);
			entry.bg.lineStyle(4.5, activeGlowInner, 0.3);
			traceFolderTabArch(entry.bg, w, topY, h, shoulder);

			// Solid folder-tab fill.
			entry.bg.lineStyle(0);
			entry.bg.beginFill(activeFill, 0.98);
			traceFolderTabArch(entry.bg, w, topY, h, shoulder);
			entry.bg.lineTo(0, h);
			entry.bg.closePath();
			entry.bg.endFill();

			// Subtle bright top-edge sheen.
			const sheenInset = Math.min(shoulder + 2, w * 0.36);
			entry.bg.lineStyle(1.5, activeTopSheen, 0.55);
			entry.bg.moveTo(sheenInset, topY + 2);
			entry.bg.lineTo(w - sheenInset, topY + 2);

			// Open-bottom glowing arch stroke (breaks the baseline underneath).
			entry.bg.lineStyle(1.8, activeBorder, 1);
			traceFolderTabArch(entry.bg, w, topY, h, shoulder);

			// Small seam cover so the active tab opens cleanly across the baseline.
			const seamInset = Math.max(4, shoulder * 0.48);
			entry.bg.lineStyle(0);
			entry.bg.beginFill(activeFill, 0.98);
			entry.bg.drawRect(seamInset, h - 1, Math.max(4, w - seamInset * 2), 2.5);
			entry.bg.endFill();

			entry.label.style.fill = 0xffffff;
			entry.label.style.dropShadow = true;
			entry.label.style.dropShadowColor = accent;
			entry.label.style.dropShadowBlur = 6;
			entry.label.style.dropShadowAlpha = 0.9;
			entry.label.style.dropShadowDistance = 0;
			entry.label.position.set(w * 0.5, (topY + h) * 0.5 + 0.5);
		} else if (hovered) {
			entry.node.zIndex = rowBaseZ + 5;
			entry.bg.lineStyle(0);
			entry.bg.beginFill(0x132234, 0.95);
			traceFolderTabArch(entry.bg, w, topY, h, shoulder);
			entry.bg.lineTo(0, h);
			entry.bg.closePath();
			entry.bg.endFill();

			entry.bg.lineStyle(1.2, hoverBorder, 0.78);
			traceFolderTabArch(entry.bg, w, topY, h, shoulder);

			entry.label.style.fill = 0xd2e9fb;
			entry.label.style.dropShadow = false;
			entry.label.position.set(w * 0.5, (topY + h) * 0.5 + 0.5);
		} else {
			const dist = Math.abs(entry.index - activeIndex);
			entry.node.zIndex = rowBaseZ + 1 + Math.max(0, 1 - dist * 0.05);
			entry.bg.lineStyle(0);
			entry.bg.beginFill(0x070e17, 0.94);
			traceFolderTabArch(entry.bg, w, topY, h, shoulder);
			entry.bg.lineTo(0, h);
			entry.bg.closePath();
			entry.bg.endFill();

			entry.bg.lineStyle(1, inactiveBorder, 0.42);
			traceFolderTabArch(entry.bg, w, topY, h, shoulder);

			entry.label.style.fill = 0x5d758c;
			entry.label.style.dropShadow = false;
			entry.label.position.set(w * 0.5, (topY + h) * 0.5 + 0.5);
		}
	}
}

export function rebuildLivingRoomSectionTabsView(options = {}) {
	const {
		PIXI,
		tvSubsetTabBar,
		destroyContainerChildren,
		sections = [],
		maxWidth = 300,
		isMobile = false,
		fontFamily = '"Share Tech Mono", Minecraft, monospace',
		onSectionSelected = () => {},
		onRedraw = () => {},
	} = options;

	if (!tvSubsetTabBar) return { tabNodes: [], height: 0 };
	destroyContainerChildren(tvSubsetTabBar);
	tvSubsetTabBar.sortableChildren = true;
	if (!Array.isArray(sections) || sections.length <= 1) {
		tvSubsetTabBar.visible = false;
		return { tabNodes: [], height: 0 };
	}

	const compactMobile = isMobile && Math.floor(maxWidth) < 460;
	const fontSize = compactMobile ? 8 : (isMobile ? 9 : 10);
	const padX = compactMobile ? 3 : (isMobile ? 6 : 9);
	const shoulder = compactMobile ? 9 : (isMobile ? 12 : 16);
	const overlap = Math.round(shoulder * (compactMobile ? 0.6 : 0.55));
	const tabH = compactMobile ? 23 : (isMobile ? 25 : 29);
	const inactiveDrop = compactMobile ? 3 : (isMobile ? 4 : 5);
	const rowGapY = 6;
	const usableWidth = Math.max(120, Math.floor(maxWidth));

	const items = sections.map((section, index) => {
		const node = new PIXI.Container();
		const bg = new PIXI.Graphics();
		const text = new PIXI.Text(String(section?.label || section?.title || `PART ${index + 1}`).toUpperCase(), {
			fontFamily,
			fontSize,
			fill: 0x5d758c,
			letterSpacing: 0.65,
			align: 'center',
		});
		text.anchor.set(0.5, 0.5);
		const w = Math.max(shoulder * 2 + 20, Math.ceil(text.width + padX * 2 + shoulder * (compactMobile ? 1.25 : 1.45)));
		text.position.set(w * 0.5, tabH * 0.5 + 0.5);
		node.addChild(bg, text);
		node.eventMode = 'static';
		node.cursor = 'pointer';
		const hitInset = Math.max(3, shoulder * 0.35);
		node.hitArea = new PIXI.Polygon([
			hitInset, tabH,
			shoulder * 0.85, 0,
			w - shoulder * 0.85, 0,
			w - hitInset, tabH,
		]);
		const entry = {
			node,
			bg,
			label: text,
			width: w,
			height: tabH,
			shoulder,
			inactiveDrop,
			rowIndex: 0,
			hovered: false,
			index,
		};
		node.on('pointerdown', (event) => {
			event.stopPropagation?.();
		});
		node.on('pointerover', () => {
			entry.hovered = true;
			onRedraw();
		});
		node.on('pointerout', () => {
			entry.hovered = false;
			onRedraw();
		});
		node.on('pointertap', (event) => {
			event.stopPropagation?.();
			onSectionSelected(index);
		});
		return entry;
	});

	const rows = [];
	let currentRow = [];
	let currentRowW = 0;
	for (const item of items) {
		const nextW = currentRow.length ? (currentRowW - overlap + item.width) : item.width;
		if (currentRow.length && nextW > usableWidth) {
			rows.push({ items: currentRow, width: currentRowW });
			currentRow = [item];
			currentRowW = item.width;
		} else {
			currentRow.push(item);
			currentRowW = nextW;
		}
	}
	if (currentRow.length) {
		rows.push({ items: currentRow, width: currentRowW });
	}

	const tabNodes = [];
	for (let r = 0; r < rows.length; r++) {
		const row = rows[r];
		let cursorX = -row.width * 0.5;
		const rowY = r * (tabH + rowGapY);
		const baseline = new PIXI.Graphics();
		baseline.position.set(0, rowY + tabH);
		baseline.zIndex = r * 10 + 4;
		tvSubsetTabBar.addChild(baseline);
		tabNodes.push({
			isBaseline: true,
			bg: baseline,
			label: true,
			halfSpan: Math.min(usableWidth * 0.5, row.width * 0.5 + 14),
		});
		for (const item of row.items) {
			item.rowIndex = r;
			item.node.position.set(Math.round(cursorX), rowY);
			tvSubsetTabBar.addChild(item.node);
			tabNodes.push(item);
			cursorX += item.width - overlap;
		}
	}

	tvSubsetTabBar.visible = true;
	const height = rows.length * tabH + Math.max(0, rows.length - 1) * rowGapY;
	return { tabNodes, height };
}
