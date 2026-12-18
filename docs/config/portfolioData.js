export const PORTFOLIO_MEDIA_IMAGE = 'image';
export const PORTFOLIO_MEDIA_GIF = 'gif';
export const PORTFOLIO_MEDIA_VIDEO = 'video';
export const PORTFOLIO_HIGHLIGHT_ACCENT = 'accent';
export const PORTFOLIO_HIGHLIGHT_RAINBOW = 'rainbow';

export const PORTFOLIO_EMPTY_SLIDE = {
	type: PORTFOLIO_MEDIA_IMAGE,
	src: './assets/images/Uh-Oh.png',
	title: 'Empty Slot',
	overview: 'No media has been attached to this slot yet.',
	design: 'Use this slot for future mockups, flow captures, or concept art.',
	technical: 'Attach a slides array to activate the full walkthrough for this project.',
	highlights: [],
	links: [],
};

export const PORTFOLIO_PROJECTS = [
	{
		id: 'default-home',
		label: 'MAIN PAGE',
		title: 'Main Page',
		summary: 'Thanks for visiting my page! There might be some cool stuff if you poke around a bit :)',
		status: 'ready',
		accent: 0x8eb8ff,
		useDesktopFeed: true,
		stack: ['Portfolio', 'PIXI', 'WebGL'],
		links: [],
		slides: [
			{
				type: PORTFOLIO_MEDIA_IMAGE,
				src: './assets/images/logo.png',
				title: 'masonwalker.tech',
				overview: 'Thanks for visiting my page! There might be some cool stuff if you poke around a bit :)',
				design: '',
				technical: '',
				highlights: [
					{ text: 'bro-link synced', style: PORTFOLIO_HIGHLIGHT_ACCENT },
				],
				links: [],
			},
		],
	},
	{
		id: 'slot-b',
		label: 'TILEZU',
		title: 'Tilezu',
		cover: './assets/images/launcherLogo.png',
		summary: 'A universal, local-first Windows launcher for PC games, ROMs, standalone apps, and connected emulators.',
		status: 'ready',
		accent: 0xcf5f8f,
		stack: ['Tauri', 'Rust', 'TypeScript'],
		// Shared copy across subsets; any section or slide can override any field below.
		overview: 'A universal, local-first Windows launcher built to bring any game, ROM, or connected emulator into one seamless shell. The platforms shown are just examples of what is installed on my machine.',
		design: 'Inspired by the Frutiger Aero feel of Nintendo frontends like the Wii and 3DS home menus. Beyond the look, my main goal was to make everything as clear and easy to follow as possible, so you can just open it and find what you want to play without digging through cluttered menus or storefronts.',
		technical: 'Built with Tauri, Rust, and TypeScript. Rust handles local filesystem scanning, store discovery, playtime tracking, and launching while keeping all data on your machine.',
		highlights: [
			{ text: 'Tauri', style: PORTFOLIO_HIGHLIGHT_RAINBOW },
			{ text: 'Rust', style: PORTFOLIO_HIGHLIGHT_RAINBOW },
			{ text: 'local-first', style: PORTFOLIO_HIGHLIGHT_ACCENT },
			{ text: 'TypeScript', style: PORTFOLIO_HIGHLIGHT_ACCENT },
		],
		links: [
			{ label: 'GitHub Repository', url: 'https://github.com/maywok/Tilezu' },
			{ label: 'Download (v0.1.0)', url: 'https://github.com/maywok/Tilezu/releases/latest' },
		],
		sections: [
			{
				id: 'home',
				label: 'HOME',
				overview: 'A universal, local-first Windows launcher built to bring your games, ROMs, connected emulators, and user defined executables into one seamless shell. The platforms pictured (like Steam or Xbox) are just examples of what I happen to have installed. You can switch between scroll and grid views, dark or light themes as well as built-in media controls for things like Spotify or YouTube.',
				slides: [
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/home/home_scroll.png',
						title: 'Systems Home (Dark)',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/home/home_scroll_light.png',
						title: 'Systems Home (Light)',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/home/home_grid.png',
						title: 'Systems Grid View',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/home/media_player.png',
						title: 'Now Playing Controls',
					},
				],
			},
			{
				id: 'games',
				label: 'GAMES',
				overview: 'Browse a single system or your full library in scroll or grid view. Each title displays its cover art, tracked playtime, and achievements, with quick options to launch, rename, or swap in custom artwork. Games can also be grouped into systems and collections for easy organization.',
				slides: [
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/game/game_scroll.png',
						title: 'Game Scroll View',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/game/game_grid.png',
						title: 'Game Grid View',
					},
				],
			},
			{
				id: 'rungo',
				label: 'RUNGOS',
				overview: 'Playtime is tracked locally (and through Steam as the only supported provider currently) and earns tokens you can spend on a gacha roll to unlock collectible Rungos. Pin a signature Rungo to the title bar or place them in the Rungo Range habitat.',
				slides: [
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/rungo/rungo_roll.png',
						title: 'Rungo Roll & Collection',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/rungo/rungo_range.png',
						title: 'Rungo Range',
					},
				],
			},
			{
				id: 'onboarding',
				label: 'ONBOARDING',
				overview: 'During First time setup you can pick your folders, choose which file types to scan (ROMs, disc images, standalone executables, or launcher entries), run a preview scan, and let indexing finish in the background.',
				slides: [
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/onboarding/account_create.png',
						title: 'Local Profile Setup',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/onboarding/file_import.png',
						title: 'Library Import',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/onboarding/summary.png',
						title: 'Setup Summary',
					},
				],
			},
			{
				id: 'settings',
				label: 'SETTINGS',
				overview: 'Adjust your quick launcher preferences or build your own custom system or group, including non-game apps. You can customize icons and their background art with a limit of two-tone accent colors. Support for auto-sorting rules or you can manually assign titles.',
				slides: [
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/settings/settings.png',
						title: 'Quick Settings',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/settings/custom_system.png',
						title: 'Custom System Editor',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/settings/custom_import.png',
						title: 'Assign Apps & Games',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Tilezu/settings/custom_system_ui.png',
						title: 'Custom System View',
					},
				],
			},
		],
	},
	{
		id: 'slot-c',
		label: 'COSMIC ROCKERS',
		title: 'Cosmic Rockers',
		cover: './assets/images/cosmicRockersLogo.png',
		summary: 'A 2D co-op shooter with a breakable world that I helped build with my teammate Dominik David at Colorado State University.',
		status: 'ready',
		accent: 0x7fd13b,
		stack: ['Godot', 'GDScript', 'Steam API', 'P2P Multiplayer'],
		overview: 'A 2D co-op shooter with a breakable world that I helped build with my teammate Dominik David during my final semester at Colorado State University. You dig and fight through procedurally generated caves to find and retrieve the "Chorde," fend off enemies using a few different weapons with their own attributes, and make it back to your ship to extract it.',
		design: 'We used a pixel-art style setting 16 x 16 as a standard for sprite tile sets. Our original idea was much bigger but due to time constraints we trimmed the scope down to the essentials: multiplayer, terrain generation, responsive platforming (coyote time, variable jump height, etc.), enemy AI, and clear win/lose conditions. Ideas we hoped to build but left out included player classes, power ups, more enemy types, and stage hazards.',
		technical: 'Built in Godot using GDScript. Uses Steams API for peer-to-peer connections, Perlin noise cave generation with island removal, 3x3 minimal auto-tiling, raycast weapons, networked movement (syncing both input and position), synced health and death, and host-controlled enemy AI driven by a state machine (idle, patrol, chase, attack, flee). The toughest challenges were chunked terrain broadcasting, managing bandwidth usage, initialization ordering, and boundary creation.',
		highlights: [
			{ text: 'Godot', style: PORTFOLIO_HIGHLIGHT_RAINBOW },
			{ text: 'GDScript', style: PORTFOLIO_HIGHLIGHT_RAINBOW },
			{ text: 'Steam API', style: PORTFOLIO_HIGHLIGHT_ACCENT },
			{ text: 'P2P Multiplayer', style: PORTFOLIO_HIGHLIGHT_ACCENT },
			{ text: 'Procedural Gen', style: PORTFOLIO_HIGHLIGHT_ACCENT },
		],
		links: [
			{ label: 'GitHub Repository', url: 'https://github.com/csu-hci-projects/FA25-Cosmic-Rockers' },
		],
		sections: [
			{
				id: 'gameplay',
				label: 'GAMEPLAY',
				overview: 'A 2D co-op shooter with a breakable world that I helped build with my teammate Dominik David during my final semester at Colorado State University. You dig and fight through procedurally generated caves to find and retrieve the "Chorde," fend off enemies using a few different weapons with their own attributes, and make it back to your ship to extract it.',
				slides: [
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/images/cosmicRockersLogo.png',
						title: 'Cosmic Rockers',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Cosmic%20Rockers/load_into_planet.png',
						title: 'Planet Drop Animation',
						overview: 'Before each stage begins, this transition plays showing the map and your ship locking onto the chosen planet before digging straight down into its crust.',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Cosmic%20Rockers/async_multiplayer.png',
						title: 'Multiplayer Playtest',
						overview: 'A four-player playtest of our multiplayer functionality, making sure everything is synced up!',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Cosmic%20Rockers/results.png',
						title: 'Run Results',
						overview: 'Shown once you win or die in a run. Tracks per-player stats for blocks broken, damage taken and dealt, enemies killed, and deaths',
					},
				],
			},
			{
				id: 'worlds',
				label: 'WORLDS',
				overview: 'Planets are procedurally generated with Perlin noise and an island-removal algorithm, using 3x3 minimal auto-tiled terrain and parallaxed backgrounds. The four worlds are Drobbo, Balorb, Symnt, and Axtov.',
				slides: [
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Cosmic%20Rockers/drobbo.png',
						title: 'Drobbo',
						overview: 'Drobbo, a dark, rocky, rainy planetwith gigantic stalagmites and stalactites looming in the background.',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Cosmic%20Rockers/balorb.png',
						title: 'Balorb',
						overview: 'Balorb, a volcanic planet layered with molten rock and glowing lava falls so hot it looks like theyre dancing',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Cosmic%20Rockers/symnt.png',
						title: 'Symnt',
						overview: 'Symnt, an overgrown jungle planet filled with mossy terrain, hanging vines, and drifting leaves.',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Cosmic%20Rockers/axtov.png',
						title: 'Axtov',
						overview: 'Axtov, a vibrant crystal planet wthat sparkles despite its jagged edges. Sharp formations can be seen in the background.',
					},
				],
			},
			{
				id: 'music',
				label: 'MUSIC',
				overview: 'Taken at my apartment where Dominik and I recorded some of the original music for the game. In-game, the soundtrack shifts instrumentation dynamically based on the level.',
				slides: [
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/Cosmic%20Rockers/jam_sesh.jpg',
						title: 'Recording the Soundtrack',
					},
				],
			},
		],
	},
	{
		id: 'slot-d',
		label: 'TAXI TIP PREDICTOR',
		title: 'NYC Taxi Tip Prediction',
		cover: './assets/images/taxiTipLogo.png',
		summary: 'A big data project built with Apache Spark, HDFS, and Random Forest to predict NYC Yellow Taxi tips across ~30.2M cleaned trips.',
		status: 'ready',
		accent: 0xf4c430,
		stack: ['Java', 'Apache Spark', 'HDFS', 'Random Forest'],
		overview: 'Final project for CS-435 (Big Data) at Colorado State University, built with my teammates Evan Tone, Graham Crosbie, and Matthew Warburton. Unlike rideshare apps, NYC cabs do not always give helpful tip suggestions, so we analyzed public NYC TLC Yellow Taxi trip data to predict tip amounts and identify what actually drives them.',
		design: 'Because tipping behavior is noisy and non-linear, we chose a Random Forest over standard linear regression and evaluated it with RMSE so errors stay easy to interpret in dollars. Predictions were broken into six time-of-day windows and paired with MAE, R^2, and feature importance weights, pointing toward offering riders a few realistic tip options rather than a single rigid number.',
		technical: 'Written in Java using Apache Spark and Maven. Stored 7.39 GB of NYC Yellow Taxi trip CSVs (January 2015 and January through March 2016) in HDFS, loaded them into Spark JavaRDDs, and filtered out invalid records (negative distances, zero fares, bad timestamps, and cash trips since cash tips are not recorded). Tuned tree count, depth, and minimum leaf size while tracking runtime, memory, shuffle cost, and partitioning across roughly 30.2 million cleaned trips.',
		highlights: [
			{ text: 'Java', style: PORTFOLIO_HIGHLIGHT_RAINBOW },
			{ text: 'Apache Spark', style: PORTFOLIO_HIGHLIGHT_RAINBOW },
			{ text: 'HDFS', style: PORTFOLIO_HIGHLIGHT_ACCENT },
			{ text: 'Random Forest', style: PORTFOLIO_HIGHLIGHT_ACCENT },
			{ text: '30.2M Trips', style: PORTFOLIO_HIGHLIGHT_ACCENT },
		],
		links: [
			{ label: 'GitHub Repository', url: 'https://github.com/maywok/taxi-tip-prediction' },
		],
		sections: [
			{
				id: 'overview',
				label: 'OVERVIEW',
				overview: 'Final project for CS-435 (Big Data) at Colorado State University, built with my teammates Evan Tone, Graham Crosbie, and Matthew Warburton. Unlike rideshare apps, NYC cabs do not always give helpful tip suggestions, so we processed 7.39 GB of public NYC TLC Yellow Taxi data to predict tip amounts and see which factors matter most.',
				slides: [
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/TaxiTip/pipeline_overview.png',
						title: 'Pipeline & Model Overview',
					},
				],
			},
			{
				id: 'results',
				label: 'RESULTS',
				overview: 'Across 30.2 million cleaned trips, fare amount and trip distance accounted for over 70% of feature weight. Overall RMSE landed around $1.38, performing best during predictable evening hours ($1.22) and weakest in early morning ($1.86).',
				slides: [
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/TaxiTip/rmse_by_time.png',
						title: 'Error (RMSE) vs. Trip Volume',
						overview: 'Prediction error tracks closely with sample size and consistency. Evening rides hit the lowest RMSE at $1.22, while early morning had the fewest trips (0.97M) and the highest error ($1.86).',
					},
					{
						type: PORTFOLIO_MEDIA_IMAGE,
						src: './assets/portfolio/TaxiTip/avg_tip_by_time.png',
						title: 'Average Tip by Time of Day',
						overview: 'Tips trend upward later in the day, rising from $2.38 during the morning rush to $2.87 in the early morning, alongside a wider standard deviation ($2.92).',
					},
				],
			},
		],
	},
	{ id: 'slot-e', label: 'EMPTY', title: 'Empty Slot', summary: 'No project assigned yet.', status: 'empty', accent: 0x4f80bf, stack: [], links: [], slides: [PORTFOLIO_EMPTY_SLIDE] },
	{ id: 'slot-f', label: 'EMPTY', title: 'Empty Slot', summary: 'No project assigned yet.', status: 'empty', accent: 0x7a659d, stack: [], links: [], slides: [PORTFOLIO_EMPTY_SLIDE] },
];

export const portfolioProjectsById = new Map(PORTFOLIO_PROJECTS.map((project) => [project.id, project]));

export const VHS_TAPE_LIBRARY = PORTFOLIO_PROJECTS.map((project) => ({
	id: project.id,
	projectId: project.id,
	label: project.label,
	title: project.title,
	status: project.status,
	hasContent: project.status !== 'empty',
	accent: project.accent,
	summary: project.summary,
}));
