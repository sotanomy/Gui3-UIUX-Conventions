//! GUI3 App Icon Atlas v6.5.1 (v6.5.0 artwork) — 1-to-1 Rust Dioxus 0.7 Target (`Gui3Icon` + `Copy` u32 `IconId`)
use dioxus::prelude::*;

#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
pub struct IconId(pub u32);

impl IconId {
    pub const ADD: Self = Self(0);
    pub const LIGHTBULB: Self = Self(1);
    pub const REPO: Self = Self(2);
    pub const REPO_FORKED: Self = Self(3);
    pub const GIT_PULL_REQUEST: Self = Self(4);
    pub const RECORD_KEYS: Self = Self(5);
    pub const TAG: Self = Self(6);
    pub const PERSON: Self = Self(7);
    pub const SOURCE_CONTROL: Self = Self(8);
    pub const MIRROR: Self = Self(9);
    pub const STAR_EMPTY: Self = Self(10);
    pub const COMMENT: Self = Self(11);
    pub const WARNING: Self = Self(12);
    pub const SEARCH: Self = Self(13);
    pub const SIGN_OUT: Self = Self(14);
    pub const SIGN_IN: Self = Self(15);
    pub const EYE: Self = Self(16);
    pub const CIRCLE_FILLED: Self = Self(17);
    pub const PRIMITIVE_SQUARE: Self = Self(18);
    pub const EDIT: Self = Self(19);
    pub const INFO: Self = Self(20);
    pub const LOCK: Self = Self(21);
    pub const CLOSE: Self = Self(22);
    pub const SYNC: Self = Self(23);
    pub const DESKTOP_DOWNLOAD: Self = Self(24);
    pub const BEAKER: Self = Self(25);
    pub const VM: Self = Self(26);
    pub const FILE: Self = Self(27);
    pub const ELLIPSIS: Self = Self(28);
    pub const REPLY: Self = Self(29);
    pub const ORGANIZATION: Self = Self(30);
    pub const NEW_FILE: Self = Self(31);
    pub const NEW_FOLDER: Self = Self(32);
    pub const TRASH: Self = Self(33);
    pub const HISTORY: Self = Self(34);
    pub const FOLDER: Self = Self(35);
    pub const TERMINAL: Self = Self(36);
    pub const SYMBOL_EVENT: Self = Self(37);
    pub const ERROR: Self = Self(38);
    pub const SYMBOL_VARIABLE: Self = Self(39);
    pub const SYMBOL_ARRAY: Self = Self(40);
    pub const SYMBOL_NAMESPACE: Self = Self(41);
    pub const SYMBOL_METHOD: Self = Self(42);
    pub const SYMBOL_BOOLEAN: Self = Self(43);
    pub const SYMBOL_NUMERIC: Self = Self(44);
    pub const SYMBOL_STRUCTURE: Self = Self(45);
    pub const SYMBOL_PARAMETER: Self = Self(46);
    pub const SYMBOL_KEY: Self = Self(47);
    pub const GO_TO_FILE: Self = Self(48);
    pub const SYMBOL_ENUM: Self = Self(49);
    pub const SYMBOL_RULER: Self = Self(50);
    pub const ACTIVATE_BREAKPOINTS: Self = Self(51);
    pub const ARCHIVE: Self = Self(52);
    pub const ARROW_BOTH: Self = Self(53);
    pub const ARROW_DOWN: Self = Self(54);
    pub const ARROW_LEFT: Self = Self(55);
    pub const ARROW_RIGHT: Self = Self(56);
    pub const ARROW_SMALL_DOWN: Self = Self(57);
    pub const ARROW_SMALL_LEFT: Self = Self(58);
    pub const ARROW_SMALL_RIGHT: Self = Self(59);
    pub const ARROW_SMALL_UP: Self = Self(60);
    pub const ARROW_UP: Self = Self(61);
    pub const BELL: Self = Self(62);
    pub const BOLD: Self = Self(63);
    pub const BOOK: Self = Self(64);
    pub const BOOKMARK: Self = Self(65);
    pub const DEBUG_BREAKPOINT_CONDITIONAL_UNVERIFIED: Self = Self(66);
    pub const DEBUG_BREAKPOINT_CONDITIONAL: Self = Self(67);
    pub const DEBUG_BREAKPOINT_DATA_UNVERIFIED: Self = Self(68);
    pub const DEBUG_BREAKPOINT_DATA: Self = Self(69);
    pub const DEBUG_BREAKPOINT_LOG_UNVERIFIED: Self = Self(70);
    pub const DEBUG_BREAKPOINT_LOG: Self = Self(71);
    pub const BRIEFCASE: Self = Self(72);
    pub const BROADCAST: Self = Self(73);
    pub const BROWSER: Self = Self(74);
    pub const BUG: Self = Self(75);
    pub const CALENDAR: Self = Self(76);
    pub const CASE_SENSITIVE: Self = Self(77);
    pub const CHECK: Self = Self(78);
    pub const CHECKLIST: Self = Self(79);
    pub const CHEVRON_DOWN: Self = Self(80);
    pub const CHEVRON_LEFT: Self = Self(81);
    pub const CHEVRON_RIGHT: Self = Self(82);
    pub const CHEVRON_UP: Self = Self(83);
    pub const CHROME_CLOSE: Self = Self(84);
    pub const CHROME_MAXIMIZE: Self = Self(85);
    pub const CHROME_MINIMIZE: Self = Self(86);
    pub const CHROME_RESTORE: Self = Self(87);
    pub const CIRCLE: Self = Self(88);
    pub const CIRCLE_SLASH: Self = Self(89);
    pub const CIRCUIT_BOARD: Self = Self(90);
    pub const CLEAR_ALL: Self = Self(91);
    pub const CLIPPY: Self = Self(92);
    pub const CLOSE_ALL: Self = Self(93);
    pub const CLOUD_DOWNLOAD: Self = Self(94);
    pub const CLOUD_UPLOAD: Self = Self(95);
    pub const CODE: Self = Self(96);
    pub const COLLAPSE_ALL: Self = Self(97);
    pub const COLOR_MODE: Self = Self(98);
    pub const COMMENT_DISCUSSION: Self = Self(99);
    pub const CREDIT_CARD: Self = Self(100);
    pub const DASH: Self = Self(101);
    pub const DASHBOARD: Self = Self(102);
    pub const DATABASE: Self = Self(103);
    pub const DEBUG_CONTINUE: Self = Self(104);
    pub const DEBUG_DISCONNECT: Self = Self(105);
    pub const DEBUG_PAUSE: Self = Self(106);
    pub const DEBUG_RESTART: Self = Self(107);
    pub const DEBUG_START: Self = Self(108);
    pub const DEBUG_STEP_INTO: Self = Self(109);
    pub const DEBUG_STEP_OUT: Self = Self(110);
    pub const DEBUG_STEP_OVER: Self = Self(111);
    pub const DEBUG_STOP: Self = Self(112);
    pub const DEBUG: Self = Self(113);
    pub const DEVICE_CAMERA_VIDEO: Self = Self(114);
    pub const DEVICE_CAMERA: Self = Self(115);
    pub const DEVICE_MOBILE: Self = Self(116);
    pub const DIFF_ADDED: Self = Self(117);
    pub const DIFF_IGNORED: Self = Self(118);
    pub const DIFF_MODIFIED: Self = Self(119);
    pub const DIFF_REMOVED: Self = Self(120);
    pub const DIFF_RENAMED: Self = Self(121);
    pub const DIFF: Self = Self(122);
    pub const DISCARD: Self = Self(123);
    pub const EDITOR_LAYOUT: Self = Self(124);
    pub const EMPTY_WINDOW: Self = Self(125);
    pub const EXCLUDE: Self = Self(126);
    pub const EXTENSIONS: Self = Self(127);
    pub const EYE_CLOSED: Self = Self(128);
    pub const FILE_BINARY: Self = Self(129);
    pub const FILE_CODE: Self = Self(130);
    pub const FILE_MEDIA: Self = Self(131);
    pub const FILE_PDF: Self = Self(132);
    pub const FILE_SUBMODULE: Self = Self(133);
    pub const FILE_SYMLINK_DIRECTORY: Self = Self(134);
    pub const FILE_SYMLINK_FILE: Self = Self(135);
    pub const FILE_ZIP: Self = Self(136);
    pub const FILES: Self = Self(137);
    pub const FILTER: Self = Self(138);
    pub const FLAME: Self = Self(139);
    pub const FOLD_DOWN: Self = Self(140);
    pub const FOLD_UP: Self = Self(141);
    pub const FOLD: Self = Self(142);
    pub const FOLDER_ACTIVE: Self = Self(143);
    pub const FOLDER_OPENED: Self = Self(144);
    pub const GEAR: Self = Self(145);
    pub const GIFT: Self = Self(146);
    pub const GIST_SECRET: Self = Self(147);
    pub const GIT_COMMIT: Self = Self(148);
    pub const GIT_COMPARE: Self = Self(149);
    pub const GIT_MERGE: Self = Self(150);
    pub const GLOBE: Self = Self(151);
    pub const GRABBER: Self = Self(152);
    pub const GRAPH: Self = Self(153);
    pub const GRIPPER: Self = Self(154);
    pub const HEART: Self = Self(155);
    pub const HOME: Self = Self(156);
    pub const HORIZONTAL_RULE: Self = Self(157);
    pub const HUBOT: Self = Self(158);
    pub const INBOX: Self = Self(159);
    pub const ISSUE_REOPENED: Self = Self(160);
    pub const ISSUES: Self = Self(161);
    pub const ITALIC: Self = Self(162);
    pub const JERSEY: Self = Self(163);
    pub const JSON: Self = Self(164);
    pub const KEBAB_VERTICAL: Self = Self(165);
    pub const KEY: Self = Self(166);
    pub const LAW: Self = Self(167);
    pub const LIGHTBULB_AUTOFIX: Self = Self(168);
    pub const LINK_EXTERNAL: Self = Self(169);
    pub const LINK: Self = Self(170);
    pub const LIST_ORDERED: Self = Self(171);
    pub const LIST_UNORDERED: Self = Self(172);
    pub const LIVE_SHARE: Self = Self(173);
    pub const LOADING: Self = Self(174);
    pub const LOCATION: Self = Self(175);
    pub const MAIL_READ: Self = Self(176);
    pub const MAIL: Self = Self(177);
    pub const MARKDOWN: Self = Self(178);
    pub const MEGAPHONE: Self = Self(179);
    pub const MENTION: Self = Self(180);
    pub const MILESTONE: Self = Self(181);
    pub const MORTAR_BOARD: Self = Self(182);
    pub const MOVE: Self = Self(183);
    pub const MULTIPLE_WINDOWS: Self = Self(184);
    pub const MUTE: Self = Self(185);
    pub const NO_NEWLINE: Self = Self(186);
    pub const NOTE: Self = Self(187);
    pub const OCTOFACE: Self = Self(188);
    pub const OPEN_PREVIEW: Self = Self(189);
    pub const PACKAGE: Self = Self(190);
    pub const PAINTCAN: Self = Self(191);
    pub const PIN: Self = Self(192);
    pub const PLAY: Self = Self(193);
    pub const PLUG: Self = Self(194);
    pub const PRESERVE_CASE: Self = Self(195);
    pub const PREVIEW: Self = Self(196);
    pub const PROJECT: Self = Self(197);
    pub const PULSE: Self = Self(198);
    pub const QUESTION: Self = Self(199);
    pub const QUOTE: Self = Self(200);
    pub const RADIO_TOWER: Self = Self(201);
    pub const REACTIONS: Self = Self(202);
    pub const REFERENCES: Self = Self(203);
    pub const REFRESH: Self = Self(204);
    pub const REGEX: Self = Self(205);
    pub const REMOTE_EXPLORER: Self = Self(206);
    pub const REMOTE: Self = Self(207);
    pub const REMOVE: Self = Self(208);
    pub const REPLACE_ALL: Self = Self(209);
    pub const REPLACE: Self = Self(210);
    pub const REPO_CLONE: Self = Self(211);
    pub const REPO_FORCE_PUSH: Self = Self(212);
    pub const REPO_PULL: Self = Self(213);
    pub const REPO_PUSH: Self = Self(214);
    pub const REPORT: Self = Self(215);
    pub const REQUEST_CHANGES: Self = Self(216);
    pub const ROCKET: Self = Self(217);
    pub const ROOT_FOLDER_OPENED: Self = Self(218);
    pub const ROOT_FOLDER: Self = Self(219);
    pub const RSS: Self = Self(220);
    pub const SAVE_ALL: Self = Self(221);
    pub const SAVE_AS: Self = Self(222);
    pub const SAVE: Self = Self(223);
    pub const SCREEN_FULL: Self = Self(224);
    pub const SCREEN_NORMAL: Self = Self(225);
    pub const SEARCH_STOP: Self = Self(226);
    pub const SERVER: Self = Self(227);
    pub const SETTINGS_GEAR: Self = Self(228);
    pub const SETTINGS: Self = Self(229);
    pub const SHIELD: Self = Self(230);
    pub const SMILEY: Self = Self(231);
    pub const SORT_PRECEDENCE: Self = Self(232);
    pub const SPLIT_HORIZONTAL: Self = Self(233);
    pub const SPLIT_VERTICAL: Self = Self(234);
    pub const SQUIRREL: Self = Self(235);
    pub const STAR_FULL: Self = Self(236);
    pub const STAR_HALF: Self = Self(237);
    pub const SYMBOL_CLASS: Self = Self(238);
    pub const SYMBOL_COLOR: Self = Self(239);
    pub const SYMBOL_CONSTANT: Self = Self(240);
    pub const SYMBOL_ENUM_MEMBER: Self = Self(241);
    pub const SYMBOL_FIELD: Self = Self(242);
    pub const SYMBOL_FILE: Self = Self(243);
    pub const SYMBOL_INTERFACE: Self = Self(244);
    pub const SYMBOL_KEYWORD: Self = Self(245);
    pub const SYMBOL_MISC: Self = Self(246);
    pub const SYMBOL_OPERATOR: Self = Self(247);
    pub const SYMBOL_PROPERTY: Self = Self(248);
    pub const SYMBOL_SNIPPET: Self = Self(249);
    pub const TASKLIST: Self = Self(250);
    pub const TELESCOPE: Self = Self(251);
    pub const TEXT_SIZE: Self = Self(252);
    pub const THREE_BARS: Self = Self(253);
    pub const THUMBSDOWN: Self = Self(254);
    pub const THUMBSUP: Self = Self(255);
    pub const TOOLS: Self = Self(256);
    pub const TRIANGLE_DOWN: Self = Self(257);
    pub const TRIANGLE_LEFT: Self = Self(258);
    pub const TRIANGLE_RIGHT: Self = Self(259);
    pub const TRIANGLE_UP: Self = Self(260);
    pub const UNFOLD: Self = Self(261);
    pub const UNLOCK: Self = Self(262);
    pub const UNMUTE: Self = Self(263);
    pub const UNVERIFIED: Self = Self(264);
    pub const VERIFIED: Self = Self(265);
    pub const VERSIONS: Self = Self(266);
    pub const VM_ACTIVE: Self = Self(267);
    pub const VM_OUTLINE: Self = Self(268);
    pub const VM_RUNNING: Self = Self(269);
    pub const WATCH: Self = Self(270);
    pub const WHITESPACE: Self = Self(271);
    pub const WHOLE_WORD: Self = Self(272);
    pub const WINDOW: Self = Self(273);
    pub const WORD_WRAP: Self = Self(274);
    pub const ZOOM_IN: Self = Self(275);
    pub const ZOOM_OUT: Self = Self(276);
    pub const LIST_FILTER: Self = Self(277);
    pub const LIST_FLAT: Self = Self(278);
    pub const LIST_SELECTION: Self = Self(279);
    pub const LIST_TREE: Self = Self(280);
    pub const DEBUG_BREAKPOINT_FUNCTION_UNVERIFIED: Self = Self(281);
    pub const DEBUG_BREAKPOINT_FUNCTION: Self = Self(282);
    pub const DEBUG_STACKFRAME_ACTIVE: Self = Self(283);
    pub const CIRCLE_SMALL_FILLED: Self = Self(284);
    pub const DEBUG_STACKFRAME: Self = Self(285);
    pub const DEBUG_BREAKPOINT_UNSUPPORTED: Self = Self(286);
    pub const SYMBOL_STRING: Self = Self(287);
    pub const DEBUG_REVERSE_CONTINUE: Self = Self(288);
    pub const DEBUG_STEP_BACK: Self = Self(289);
    pub const DEBUG_RESTART_FRAME: Self = Self(290);
    pub const DEBUG_ALT: Self = Self(291);
    pub const CALL_INCOMING: Self = Self(292);
    pub const CALL_OUTGOING: Self = Self(293);
    pub const MENU: Self = Self(294);
    pub const EXPAND_ALL: Self = Self(295);
    pub const FEEDBACK: Self = Self(296);
    pub const GROUP_BY_REF_TYPE: Self = Self(297);
    pub const UNGROUP_BY_REF_TYPE: Self = Self(298);
    pub const ACCOUNT: Self = Self(299);
    pub const BELL_DOT: Self = Self(300);
    pub const DEBUG_CONSOLE: Self = Self(301);
    pub const LIBRARY: Self = Self(302);
    pub const OUTPUT: Self = Self(303);
    pub const RUN_ALL: Self = Self(304);
    pub const SYNC_IGNORED: Self = Self(305);
    pub const PINNED: Self = Self(306);
    pub const SERVER_PROCESS: Self = Self(307);
    pub const SERVER_ENVIRONMENT: Self = Self(308);
    pub const PASS: Self = Self(309);
    pub const STOP_CIRCLE: Self = Self(310);
    pub const PLAY_CIRCLE: Self = Self(311);
    pub const RECORD: Self = Self(312);
    pub const DEBUG_ALT_SMALL: Self = Self(313);
    pub const VM_CONNECT: Self = Self(314);
    pub const CLOUD: Self = Self(315);
    pub const MERGE: Self = Self(316);
    pub const EXPORT: Self = Self(317);
    pub const GRAPH_LEFT: Self = Self(318);
    pub const MAGNET: Self = Self(319);
    pub const NOTEBOOK: Self = Self(320);
    pub const REDO: Self = Self(321);
    pub const CHECK_ALL: Self = Self(322);
    pub const PINNED_DIRTY: Self = Self(323);
    pub const PASS_FILLED: Self = Self(324);
    pub const CIRCLE_LARGE_FILLED: Self = Self(325);
    pub const CIRCLE_LARGE: Self = Self(326);
    pub const COMBINE: Self = Self(327);
    pub const TABLE: Self = Self(328);
    pub const VARIABLE_GROUP: Self = Self(329);
    pub const TYPE_HIERARCHY: Self = Self(330);
    pub const TYPE_HIERARCHY_SUB: Self = Self(331);
    pub const TYPE_HIERARCHY_SUPER: Self = Self(332);
    pub const GIT_PULL_REQUEST_CREATE: Self = Self(333);
    pub const RUN_ABOVE: Self = Self(334);
    pub const RUN_BELOW: Self = Self(335);
    pub const NOTEBOOK_TEMPLATE: Self = Self(336);
    pub const DEBUG_RERUN: Self = Self(337);
    pub const WORKSPACE_TRUSTED: Self = Self(338);
    pub const WORKSPACE_UNTRUSTED: Self = Self(339);
    pub const WORKSPACE_UNKNOWN: Self = Self(340);
    pub const TERMINAL_CMD: Self = Self(341);
    pub const TERMINAL_DEBIAN: Self = Self(342);
    pub const TERMINAL_LINUX: Self = Self(343);
    pub const TERMINAL_POWERSHELL: Self = Self(344);
    pub const TERMINAL_TMUX: Self = Self(345);
    pub const TERMINAL_UBUNTU: Self = Self(346);
    pub const TERMINAL_BASH: Self = Self(347);
    pub const ARROW_SWAP: Self = Self(348);
    pub const COPY: Self = Self(349);
    pub const PERSON_ADD: Self = Self(350);
    pub const FILTER_FILLED: Self = Self(351);
    pub const WAND: Self = Self(352);
    pub const DEBUG_LINE_BY_LINE: Self = Self(353);
    pub const INSPECT: Self = Self(354);
    pub const LAYERS: Self = Self(355);
    pub const LAYERS_DOT: Self = Self(356);
    pub const LAYERS_ACTIVE: Self = Self(357);
    pub const COMPASS: Self = Self(358);
    pub const COMPASS_DOT: Self = Self(359);
    pub const COMPASS_ACTIVE: Self = Self(360);
    pub const ISSUE_DRAFT: Self = Self(361);
    pub const GIT_PULL_REQUEST_CLOSED: Self = Self(362);
    pub const GIT_PULL_REQUEST_DRAFT: Self = Self(363);
    pub const DEBUG_ALL: Self = Self(364);
    pub const DEBUG_COVERAGE: Self = Self(365);
    pub const RUN_ERRORS: Self = Self(366);
    pub const FOLDER_LIBRARY: Self = Self(367);
    pub const DEBUG_CONTINUE_SMALL: Self = Self(368);
    pub const BEAKER_STOP: Self = Self(369);
    pub const GRAPH_LINE: Self = Self(370);
    pub const GRAPH_SCATTER: Self = Self(371);
    pub const PIE_CHART: Self = Self(372);
    pub const BRACKET_DOT: Self = Self(373);
    pub const BRACKET_ERROR: Self = Self(374);
    pub const LOCK_SMALL: Self = Self(375);
    pub const VERIFIED_FILLED: Self = Self(376);
    pub const NEWLINE: Self = Self(377);
    pub const LAYOUT: Self = Self(378);
    pub const LAYOUT_ACTIVITYBAR_LEFT: Self = Self(379);
    pub const LAYOUT_ACTIVITYBAR_RIGHT: Self = Self(380);
    pub const LAYOUT_PANEL_LEFT: Self = Self(381);
    pub const LAYOUT_PANEL_CENTER: Self = Self(382);
    pub const LAYOUT_PANEL_JUSTIFY: Self = Self(383);
    pub const LAYOUT_PANEL_RIGHT: Self = Self(384);
    pub const LAYOUT_PANEL: Self = Self(385);
    pub const LAYOUT_SIDEBAR_LEFT: Self = Self(386);
    pub const LAYOUT_SIDEBAR_RIGHT: Self = Self(387);
    pub const LAYOUT_STATUSBAR: Self = Self(388);
    pub const LAYOUT_MENUBAR: Self = Self(389);
    pub const LAYOUT_CENTERED: Self = Self(390);
    pub const TARGET: Self = Self(391);
    pub const INDENT: Self = Self(392);
    pub const RECORD_SMALL: Self = Self(393);
    pub const ERROR_SMALL: Self = Self(394);
    pub const ARROW_CIRCLE_DOWN: Self = Self(395);
    pub const ARROW_CIRCLE_LEFT: Self = Self(396);
    pub const ARROW_CIRCLE_RIGHT: Self = Self(397);
    pub const ARROW_CIRCLE_UP: Self = Self(398);
    pub const LAYOUT_SIDEBAR_RIGHT_OFF: Self = Self(399);
    pub const LAYOUT_PANEL_OFF: Self = Self(400);
    pub const LAYOUT_SIDEBAR_LEFT_OFF: Self = Self(401);
    pub const BLANK: Self = Self(402);
    pub const HEART_FILLED: Self = Self(403);
    pub const MAP: Self = Self(404);
    pub const MAP_FILLED: Self = Self(405);
    pub const CIRCLE_SMALL: Self = Self(406);
    pub const BELL_SLASH: Self = Self(407);
    pub const BELL_SLASH_DOT: Self = Self(408);
    pub const COMMENT_UNRESOLVED: Self = Self(409);
    pub const GIT_PULL_REQUEST_GO_TO_CHANGES: Self = Self(410);
    pub const GIT_PULL_REQUEST_NEW_CHANGES: Self = Self(411);
    pub const SEARCH_FUZZY: Self = Self(412);
    pub const COMMENT_DRAFT: Self = Self(413);
    pub const SEND: Self = Self(414);
    pub const SPARKLE: Self = Self(415);
    pub const INSERT: Self = Self(416);
    pub const MIC: Self = Self(417);
    pub const THUMBSDOWN_FILLED: Self = Self(418);
    pub const THUMBSUP_FILLED: Self = Self(419);
    pub const COFFEE: Self = Self(420);
    pub const SNAKE: Self = Self(421);
    pub const GAME: Self = Self(422);
    pub const VR: Self = Self(423);
    pub const CHIP: Self = Self(424);
    pub const PIANO: Self = Self(425);
    pub const MUSIC: Self = Self(426);
    pub const MIC_FILLED: Self = Self(427);
    pub const REPO_FETCH: Self = Self(428);
    pub const LIGHTBULB_SPARKLE: Self = Self(429);
    pub const ROBOT: Self = Self(430);
    pub const SPARKLE_FILLED: Self = Self(431);
    pub const DIFF_MULTIPLE: Self = Self(432);
    pub const SURROUND_WITH: Self = Self(433);
    pub const SHARE: Self = Self(434);
    pub const GIT_STASH: Self = Self(435);
    pub const GIT_STASH_APPLY: Self = Self(436);
    pub const GIT_STASH_POP: Self = Self(437);
    pub const CODE_OSS: Self = Self(438);
    pub const RUN_COVERAGE: Self = Self(439);
    pub const RUN_ALL_COVERAGE: Self = Self(440);
    pub const COVERAGE: Self = Self(441);
    pub const MAP_VERTICAL: Self = Self(442);
    pub const MAP_VERTICAL_FILLED: Self = Self(443);
    pub const GO_TO_SEARCH: Self = Self(444);
    pub const PERCENTAGE: Self = Self(445);
    pub const GIT_FETCH: Self = Self(446);
    pub const ADD_SMALL: Self = Self(447);
    pub const AGENT: Self = Self(448);
    pub const ARROW_CIRCLE_UP_SPARKLE: Self = Self(449);
    pub const ASK: Self = Self(450);
    pub const ATTACH: Self = Self(451);
    pub const BUILD: Self = Self(452);
    pub const CHAT_EXPORT: Self = Self(453);
    pub const CHAT_IMPORT: Self = Self(454);
    pub const CHAT_SPARKLE: Self = Self(455);
    pub const CHAT_SPARKLE_ERROR: Self = Self(456);
    pub const CHAT_SPARKLE_WARNING: Self = Self(457);
    pub const CLOCKFACE: Self = Self(458);
    pub const CLOSE_SMALL: Self = Self(459);
    pub const CLOUD_SMALL: Self = Self(460);
    pub const CODE_REVIEW: Self = Self(461);
    pub const COLLECTION: Self = Self(462);
    pub const COLLECTION_SMALL: Self = Self(463);
    pub const COMMENT_DISCUSSION_QUOTE: Self = Self(464);
    pub const COMMENT_DISCUSSION_SPARKLE: Self = Self(465);
    pub const COMPARE: Self = Self(466);
    pub const CURSOR: Self = Self(467);
    pub const DEBUG_CONNECTED: Self = Self(468);
    pub const DEVELOPER_TOOLS: Self = Self(469);
    pub const DIFF_SINGLE: Self = Self(470);
    pub const DOWNLOAD: Self = Self(471);
    pub const EDIT_CODE: Self = Self(472);
    pub const EDIT_SESSION: Self = Self(473);
    pub const EDIT_SPARKLE: Self = Self(474);
    pub const ERASER: Self = Self(475);
    pub const EXTENSIONS_LARGE: Self = Self(476);
    pub const FILE_TEXT: Self = Self(477);
    pub const FISH1_HAPPY: Self = Self(478);
    pub const FISH1_NEUTRAL: Self = Self(479);
    pub const FISH1_SAD: Self = Self(480);
    pub const FISH1_VERY_SAD: Self = Self(481);
    pub const FISH2_HAPPY: Self = Self(482);
    pub const FISH2_NEUTRAL: Self = Self(483);
    pub const FISH2_SAD: Self = Self(484);
    pub const FISH2_VERY_SAD: Self = Self(485);
    pub const FISH3_HAPPY: Self = Self(486);
    pub const FISH3_NEUTRAL: Self = Self(487);
    pub const FISH3_SAD: Self = Self(488);
    pub const FISH3_VERY_SAD: Self = Self(489);
    pub const FISH4_HAPPY: Self = Self(490);
    pub const FISH4_NEUTRAL: Self = Self(491);
    pub const FISH4_SAD: Self = Self(492);
    pub const FISH4_VERY_SAD: Self = Self(493);
    pub const FLAG: Self = Self(494);
    pub const FORWARD: Self = Self(495);
    pub const GIST: Self = Self(496);
    pub const GIT_BRANCH: Self = Self(497);
    pub const GIT_BRANCH_CHANGES: Self = Self(498);
    pub const GIT_BRANCH_CHECKOUT: Self = Self(499);
    pub const GIT_BRANCH_CONFLICTS: Self = Self(500);
    pub const GIT_BRANCH_STAGED_CHANGES: Self = Self(501);
    pub const GIT_PULL_REQUEST_COMMENT: Self = Self(502);
    pub const GIT_PULL_REQUEST_DONE: Self = Self(503);
    pub const GIT_PULL_REQUEST_ERROR: Self = Self(504);
    pub const GO_TO_EDITING_SESSION: Self = Self(505);
    pub const GRIPPER_CORNER: Self = Self(506);
    pub const IMPORTANT: Self = Self(507);
    pub const INDEX_ZERO: Self = Self(508);
    pub const KEYBOARD_TAB: Self = Self(509);
    pub const KEYBOARD_TAB_ABOVE: Self = Self(510);
    pub const KEYBOARD_TAB_BELOW: Self = Self(511);
    pub const LAYOUT_DENSITY_COMPACT: Self = Self(512);
    pub const LAYOUT_DENSITY_DEFAULT: Self = Self(513);
    pub const LAYOUT_PANEL_DOCK: Self = Self(514);
    pub const LAYOUT_SIDEBAR_LEFT_DOCK: Self = Self(515);
    pub const LAYOUT_SIDEBAR_RIGHT_DOCK: Self = Self(516);
    pub const LIGHTBULB_EMPTY: Self = Self(517);
    pub const MCP: Self = Self(518);
    pub const MERGE_INTO: Self = Self(519);
    pub const METERED_CONNECTION: Self = Self(520);
    pub const MIC_DOWNLOAD: Self = Self(521);
    pub const MIC_OFF: Self = Self(522);
    pub const MICROSOFT: Self = Self(523);
    pub const NEW_COLLECTION: Self = Self(524);
    pub const NEW_SESSION: Self = Self(525);
    pub const OPEN_IN_PRODUCT: Self = Self(526);
    pub const OPEN_IN_WINDOW: Self = Self(527);
    pub const PERSON_VOICE: Self = Self(528);
    pub const PERSON_VOICE_FILLED: Self = Self(529);
    pub const QUOTES: Self = Self(530);
    pub const REMOVE_SMALL: Self = Self(531);
    pub const RENAME: Self = Self(532);
    pub const REPO_PINNED: Self = Self(533);
    pub const REPO_SELECTED: Self = Self(534);
    pub const REPORT_QUESTION: Self = Self(535);
    pub const RIGHT_PANEL_HIDE: Self = Self(536);
    pub const RIGHT_PANEL_SHOW: Self = Self(537);
    pub const RUN_WITH_DEPS: Self = Self(538);
    pub const SCREEN_CUT: Self = Self(539);
    pub const SEARCH_LARGE: Self = Self(540);
    pub const SEARCH_SPARKLE: Self = Self(541);
    pub const SEND_TO_REMOTE_AGENT: Self = Self(542);
    pub const SESSION_IN_PROGRESS: Self = Self(543);
    pub const SHARE_WINDOW: Self = Self(544);
    pub const SKIP: Self = Self(545);
    pub const STRIKETHROUGH: Self = Self(546);
    pub const SYMBOL_METHOD_ARROW: Self = Self(547);
    pub const TERMINAL_GIT_BASH: Self = Self(548);
    pub const TERMINAL_SECURE: Self = Self(549);
    pub const THINKING: Self = Self(550);
    pub const TROPHY: Self = Self(551);
    pub const UNARCHIVE: Self = Self(552);
    pub const UNPIN: Self = Self(553);
    pub const VM_PENDING: Self = Self(554);
    pub const VM_SMALL: Self = Self(555);
    pub const VOICE_MODE: Self = Self(556);
    pub const VOICE_MODE_DOWNLOAD: Self = Self(557);
    pub const WINDOW_ACTIVE: Self = Self(558);
    pub const WORKTREE: Self = Self(559);
    pub const WORKTREE_SMALL: Self = Self(560);
    pub const ADD_COMPACT: Self = Self(561);
    pub const AGENT_COMPACT: Self = Self(562);
    pub const ARROW_UP_COMPACT: Self = Self(563);
    pub const ASK_COMPACT: Self = Self(564);
    pub const ATTACH_COMPACT: Self = Self(565);
    pub const BEAKER_COMPACT: Self = Self(566);
    pub const BOOK_COMPACT: Self = Self(567);
    pub const CHECK_COMPACT: Self = Self(568);
    pub const CHECKLIST_COMPACT: Self = Self(569);
    pub const CHEVRON_DOWN_COMPACT: Self = Self(570);
    pub const CHEVRON_LEFT_COMPACT: Self = Self(571);
    pub const CHEVRON_RIGHT_COMPACT: Self = Self(572);
    pub const CHEVRON_UP_COMPACT: Self = Self(573);
    pub const CIRCLE_FILLED_COMPACT: Self = Self(574);
    pub const CIRCLE_SLASH_COMPACT: Self = Self(575);
    pub const CIRCLE_SMALL_FILLED_COMPACT: Self = Self(576);
    pub const CLOSE_COMPACT: Self = Self(577);
    pub const CLOUD_COMPACT: Self = Self(578);
    pub const CLOUD_DOWNLOAD_COMPACT: Self = Self(579);
    pub const CLOUD_UPLOAD_COMPACT: Self = Self(580);
    pub const COLLAPSE_ALL_COMPACT: Self = Self(581);
    pub const COMMENT_COMPACT: Self = Self(582);
    pub const COMMENT_UNRESOLVED_COMPACT: Self = Self(583);
    pub const DEBUG_CONNECTED_COMPACT: Self = Self(584);
    pub const DEBUG_DISCONNECT_COMPACT: Self = Self(585);
    pub const EDIT_COMPACT: Self = Self(586);
    pub const ERROR_COMPACT: Self = Self(587);
    pub const FILE_MEDIA_COMPACT: Self = Self(588);
    pub const FOLDER_COMPACT: Self = Self(589);
    pub const FOLDER_OPENED_COMPACT: Self = Self(590);
    pub const GEAR_COMPACT: Self = Self(591);
    pub const GIT_BRANCH_COMPACT: Self = Self(592);
    pub const IMPORTANT_COMPACT: Self = Self(593);
    pub const LIBRARY_COMPACT: Self = Self(594);
    pub const LIGHTBULB_COMPACT: Self = Self(595);
    pub const LOADING_COMPACT: Self = Self(596);
    pub const MIC_COMPACT: Self = Self(597);
    pub const MIC_DOWNLOAD_COMPACT: Self = Self(598);
    pub const MIC_OFF_COMPACT: Self = Self(599);
    pub const PASS_COMPACT: Self = Self(600);
    pub const PASS_FILLED_COMPACT: Self = Self(601);
    pub const PERSON_VOICE_COMPACT: Self = Self(602);
    pub const PERSON_VOICE_FILLED_COMPACT: Self = Self(603);
    pub const PROJECT_COMPACT: Self = Self(604);
    pub const RECORD_KEYS_COMPACT: Self = Self(605);
    pub const REFRESH_COMPACT: Self = Self(606);
    pub const REMOTE_COMPACT: Self = Self(607);
    pub const REPO_COMPACT: Self = Self(608);
    pub const REPO_FORKED_COMPACT: Self = Self(609);
    pub const ROCKET_COMPACT: Self = Self(610);
    pub const RUN_COMPACT: Self = Self(611);
    pub const SEARCH_COMPACT: Self = Self(612);
    pub const SESSION_IN_PROGRESS_COMPACT: Self = Self(613);
    pub const SETTINGS_COMPACT: Self = Self(614);
    pub const SHIELD_COMPACT: Self = Self(615);
    pub const SPARKLE_COMPACT: Self = Self(616);
    pub const SYMBOL_COLOR_COMPACT: Self = Self(617);
    pub const SYNC_COMPACT: Self = Self(618);
    pub const TERMINAL_COMPACT: Self = Self(619);
    pub const VM_COMPACT: Self = Self(620);
    pub const VOICE_MODE_COMPACT: Self = Self(621);
    pub const VOICE_MODE_DOWNLOAD_COMPACT: Self = Self(622);
    pub const WARNING_COMPACT: Self = Self(623);
    pub const WINDOW_COMPACT: Self = Self(624);
    pub const WORKTREE_COMPACT: Self = Self(625);
    pub const MARVELL: Self = Self(626);
    pub const MARVELL_ODSP: Self = Self(627);
    pub const MARVELL_ARA: Self = Self(628);
    pub const MARVELL_NOVA: Self = Self(629);
    pub const MARVELL_SPICA: Self = Self(630);
    pub const MARVELL_ORION: Self = Self(631);
    pub const MARVELL_AQUILA: Self = Self(632);
    pub const MARVELL_COLORZ: Self = Self(633);
    pub const MARVELL_ALASKA_PHY: Self = Self(634);
    pub const MARVELL_ALASKA_AEC: Self = Self(635);
    pub const MARVELL_ALASKA_PCIE: Self = Self(636);
    pub const MARVELL_TERALYNX: Self = Self(637);
    pub const MARVELL_STRUCTERA: Self = Self(638);
    pub const MARVELL_OCTEON: Self = Self(639);
    pub const MARVELL_SIPHO_3D: Self = Self(640);
    pub const MARVELL_CUSTOM_XPU: Self = Self(641);
    pub const MARVELL_CPC: Self = Self(642);
    pub const INPHI_HERITAGE: Self = Self(643);
    pub const EYE_NRZ: Self = Self(644);
    pub const EYE_PAM4: Self = Self(645);
    pub const EYE_PAM6: Self = Self(646);
    pub const EYE_PAM8: Self = Self(647);
    pub const WAVEFORM_NRZ: Self = Self(648);
    pub const WAVEFORM_PAM4: Self = Self(649);
    pub const WAVEFORM_PAM6: Self = Self(650);
    pub const CONSTELLATION_16QAM: Self = Self(651);
    pub const GEARBOX_NRZ_PAM4: Self = Self(652);
    pub const GRAY_CODE_MAPPER: Self = Self(653);
    pub const RLM_LINEARITY: Self = Self(654);
    pub const TDECQ_EYE_MASK: Self = Self(655);
    pub const BATHTUB_BER: Self = Self(656);
    pub const BER_WATERFALL: Self = Self(657);
    pub const NYQUIST_INSERTION_LOSS: Self = Self(658);
    pub const JITTER_HISTOGRAM: Self = Self(659);
    pub const SERDES_DIFF_PAIR: Self = Self(660);
    pub const SNR_MARGIN_GAUGE: Self = Self(661);
    pub const DSP_ADC_SAR: Self = Self(662);
    pub const DSP_DAC_TX: Self = Self(663);
    pub const DSP_CTLE: Self = Self(664);
    pub const DSP_FFE_TAPS: Self = Self(665);
    pub const DSP_DFE_LOOP: Self = Self(666);
    pub const DSP_MLSD_TRELLIS: Self = Self(667);
    pub const DSP_CDR_PLL: Self = Self(668);
    pub const FEC_CONCATENATED: Self = Self(669);
    pub const FEC_SYNDROME_BIN: Self = Self(670);
    pub const XBAR_8X8: Self = Self(671);
    pub const PRBS_GENERATOR: Self = Self(672);
    pub const LOOPBACK_HOST_LINE: Self = Self(673);
    pub const AN_LT_HANDSHAKE: Self = Self(674);
    pub const RETIMER_CLOCK_CLEAN: Self = Self(675);
    pub const PTP_1588_SYNC: Self = Self(676);
    pub const MACSEC_LINE_CRYPTO: Self = Self(677);
    pub const REFLECTION_CANCELLER: Self = Self(678);
    pub const CMIS_I2C_TELEMETRY: Self = Self(679);
    pub const TIA_AMPLIFIER: Self = Self(680);
    pub const LASER_MODULATOR_DRIVER: Self = Self(681);
    pub const CW_LASER_SOURCE: Self = Self(682);
    pub const MZM_RING_MODULATOR: Self = Self(683);
    pub const PD_PHOTODIODE_ARRAY: Self = Self(684);
    pub const WDM_8LAMBDA_MUX: Self = Self(685);
    pub const OSFP_1600G_MODULE: Self = Self(686);
    pub const QSFP_DD_MODULE: Self = Self(687);
    pub const LPO_LINEAR_OPTICS: Self = Self(688);
    pub const TRO_LRO_OPTICS: Self = Self(689);
    pub const CPO_COPACKAGED_OPTICS: Self = Self(690);
    pub const NPO_NEAR_PACKAGED: Self = Self(691);
    pub const AEC_ACTIVE_CABLE: Self = Self(692);
    pub const DAC_BACKPLANE_TRACE: Self = Self(693);
    pub const UALINK_SCALEUP_MESH: Self = Self(694);
    pub const PCIE_RETIMER_LANE: Self = Self(695);
    pub const CXL_MEMORY_POOL: Self = Self(696);
    pub const ROCE_IB_XDR_FABRIC: Self = Self(697);
    pub const DAG_PIPELINE: Self = Self(698);
    pub const SWIMLANE_BOARD: Self = Self(699);
    pub const PETRI_TOKEN: Self = Self(700);
    pub const BIPARTITE_BRIDGE: Self = Self(701);
    pub const PEN_TOOL: Self = Self(702);
    pub const BEZIER_CURVE: Self = Self(703);
    pub const PEN_TOOL_PLUS: Self = Self(704);
    pub const PEN_TOOL_MINUS: Self = Self(705);
    pub const LASSO: Self = Self(706);
    pub const POLYGON_LASSO: Self = Self(707);
    pub const MAGIC_WAND: Self = Self(708);
    pub const PIPETTE: Self = Self(709);
    pub const BRUSH: Self = Self(710);
    pub const SPRAY_CAN: Self = Self(711);
    pub const STAMP: Self = Self(712);
    pub const BANDAGE: Self = Self(713);
    pub const PAINT_BUCKET: Self = Self(714);
    pub const GRADIENT: Self = Self(715);
    pub const CROP: Self = Self(716);
    pub const SLICE: Self = Self(717);
    pub const SCISSORS: Self = Self(718);
    pub const ARTBOARD: Self = Self(719);
    pub const GRID_DOTS: Self = Self(720);
    pub const CROSSHAIR: Self = Self(721);
    pub const PERSPECTIVE: Self = Self(722);
    pub const BLEND: Self = Self(723);
    pub const BORDER_RADIUS: Self = Self(724);
    pub const LINE_WEIGHT: Self = Self(725);
    pub const ALIGN_START_VERTICAL: Self = Self(726);
    pub const ALIGN_CENTER_VERTICAL: Self = Self(727);
    pub const ALIGN_END_VERTICAL: Self = Self(728);
    pub const ALIGN_START_HORIZONTAL: Self = Self(729);
    pub const ALIGN_CENTER_HORIZONTAL: Self = Self(730);
    pub const ALIGN_END_HORIZONTAL: Self = Self(731);
    pub const ALIGN_HORIZONTAL_SPACE_AROUND: Self = Self(732);
    pub const ALIGN_VERTICAL_SPACE_AROUND: Self = Self(733);
    pub const SQUARES_UNITE: Self = Self(734);
    pub const SQUARES_SUBTRACT: Self = Self(735);
    pub const SQUARES_INTERSECT: Self = Self(736);
    pub const SQUARES_EXCLUDE: Self = Self(737);
    pub const SQUARES_DIVIDE: Self = Self(738);
    pub const FLIP_HORIZONTAL: Self = Self(739);
    pub const FLIP_VERTICAL: Self = Self(740);
    pub const ROTATE_CW: Self = Self(741);
    pub const ROTATE_CCW: Self = Self(742);
    pub const SCALING: Self = Self(743);
    pub const SKEW_X: Self = Self(744);
    pub const LAYOUT_LIST: Self = Self(745);
    pub const CUBE: Self = Self(746);
    pub const AXIS_3D: Self = Self(747);
    pub const ORBIT: Self = Self(748);
    pub const ORTHOGRAPHIC: Self = Self(749);
    pub const EXTRUDE_FACE: Self = Self(750);
    pub const FILLET: Self = Self(751);
    pub const REVOLVE: Self = Self(752);
    pub const BOOLEAN_3D: Self = Self(753);
    pub const UV_UNWRAP: Self = Self(754);
    pub const BONE: Self = Self(755);
    pub const VERTEX_SNAP: Self = Self(756);
    pub const EDGE_LOOP: Self = Self(757);
    pub const FACE_NORMALS: Self = Self(758);
    pub const VOXELS: Self = Self(759);
    pub const POINT_CLOUD: Self = Self(760);
    pub const SPHERE: Self = Self(761);
    pub const HEMISPHERE: Self = Self(762);
    pub const FRUSTUM: Self = Self(763);
    pub const SLIDERS_VERTICAL: Self = Self(764);
    pub const DIALPAD: Self = Self(765);
    pub const AUDIO_WAVEFORM: Self = Self(766);
    pub const KEYBOARD_MUSIC: Self = Self(767);
    pub const METRONOME: Self = Self(768);
    pub const AUDIO_LINES: Self = Self(769);
    pub const WAVE_SINE: Self = Self(770);
    pub const LOGIC_EDGE_RISE: Self = Self(771);
    pub const LOGIC_EDGE_FALL: Self = Self(772);
    pub const BUS_BUNDLE: Self = Self(773);
    pub const WAVE_SQUARE: Self = Self(774);
    pub const TRIGGER_THRESHOLD: Self = Self(775);
    pub const PLAYHEAD: Self = Self(776);
    pub const KEYFRAME: Self = Self(777);
    pub const EASE_IN_OUT: Self = Self(778);
    pub const SCISSORS_LINE_DASHED: Self = Self(779);
    pub const RIPPLE_TRIM: Self = Self(780);
    pub const TIMECODE: Self = Self(781);
    pub const LOOP_REGION: Self = Self(782);
    pub const HEADPHONES: Self = Self(783);
    pub const HEADING_1: Self = Self(784);
    pub const HEADING_2: Self = Self(785);
    pub const HEADING_3: Self = Self(786);
    pub const UNDERLINE: Self = Self(787);
    pub const SUBSCRIPT: Self = Self(788);
    pub const SUPERSCRIPT: Self = Self(789);
    pub const PILCROW: Self = Self(790);
    pub const ALIGN_LEFT: Self = Self(791);
    pub const ALIGN_CENTER: Self = Self(792);
    pub const ALIGN_RIGHT: Self = Self(793);
    pub const ALIGN_JUSTIFY: Self = Self(794);
    pub const TEXT_QUOTE: Self = Self(795);
    pub const CALLOUT: Self = Self(796);
    pub const SLASH: Self = Self(797);
    pub const LIST_COLLAPSE: Self = Self(798);
    pub const ROW_INSERT_BOTTOM: Self = Self(799);
    pub const COLUMN_INSERT_RIGHT: Self = Self(800);
    pub const MERGE_CELLS_HORIZONTAL: Self = Self(801);
    pub const SIGMA: Self = Self(802);
    pub const ASTERISK: Self = Self(803);
    pub const KEY_ROUND: Self = Self(804);
    pub const FINGERPRINT: Self = Self(805);
    pub const SHIELD_CHECK: Self = Self(806);
    pub const API_GATEWAY: Self = Self(807);
    pub const WEBHOOK: Self = Self(808);
    pub const GPU: Self = Self(809);
    pub const MEMORY_STICK: Self = Self(810);
    pub const HARD_DRIVE: Self = Self(811);
    pub const CONTAINER: Self = Self(812);
    pub const BOXES: Self = Self(813);
    pub const NETWORK: Self = Self(814);
    pub const BRICK_WALL: Self = Self(815);
    pub const QR_CODE: Self = Self(816);
    pub const BARCODE: Self = Self(817);
    pub const NFC: Self = Self(818);
    pub const WIFI: Self = Self(819);
    pub const BATTERY_CHARGING: Self = Self(820);
    pub const SUN: Self = Self(821);
    pub const MOON: Self = Self(822);
    pub const CHART_CANDLESTICK: Self = Self(823);
    pub const CHART_AREA: Self = Self(824);
    pub const RADAR: Self = Self(825);
    pub const GAUGE: Self = Self(826);
    pub const TOGGLE_RIGHT: Self = Self(827);
    pub const TOGGLE_LEFT: Self = Self(828);
    pub const SEGMENTED_CONTROL: Self = Self(829);
    pub const BREADCRUMBS: Self = Self(830);
    pub const KANBAN: Self = Self(831);
    pub const CHART_GANTT: Self = Self(832);
    pub const MIND_MAP: Self = Self(833);
    pub const COMMAND: Self = Self(834);
    pub const OPTION: Self = Self(835);
    pub const ARROW_BIG_UP: Self = Self(836);
    pub const MOUSE_POINTER_CLICK: Self = Self(837);
    pub const HAND: Self = Self(838);
    pub const PUSHPIN: Self = Self(839);
    pub const SPARKLES: Self = Self(840);
    pub const RECEIPT: Self = Self(841);
    pub const WALLET: Self = Self(842);
    pub const WAND_SPARKLES: Self = Self(843);
    pub const PANEL_BOTTOM_OPEN: Self = Self(844);
    pub const PANEL_BOTTOM_CLOSE: Self = Self(845);
    pub const PICTURE_IN_PICTURE_2: Self = Self(846);
    pub const UPLOAD: Self = Self(847);
    pub const BOX_SELECT: Self = Self(848);
    pub const SQUARE_TERMINAL: Self = Self(849);
    pub const COMPONENT_1: Self = Self(850);
    pub const COMPONENT_2: Self = Self(851);
    pub const COMPONENT_INSTANCE: Self = Self(852);
    pub const COMPONENT_BOOLEAN: Self = Self(853);
    pub const COMPONENT_PLACEHOLDER: Self = Self(854);
    pub const TOKENS: Self = Self(855);
    pub const DIMENSIONS: Self = Self(856);
    pub const ASPECT_RATIO: Self = Self(857);
    pub const MARGIN: Self = Self(858);
    pub const PADDING: Self = Self(859);
    pub const BORDER_ALL: Self = Self(860);
    pub const BORDER_SPLIT: Self = Self(861);
    pub const BORDER_DASHED: Self = Self(862);
    pub const BORDER_DOTTED: Self = Self(863);
    pub const CORNERS: Self = Self(864);
    pub const SECTION: Self = Self(865);
    pub const VIEW_GRID: Self = Self(866);
    pub const VIEW_VERTICAL: Self = Self(867);
    pub const VIEW_HORIZONTAL: Self = Self(868);
    pub const MIXER_HORIZONTAL: Self = Self(869);
    pub const MASK_ON: Self = Self(870);
    pub const MASK_OFF: Self = Self(871);
    pub const SHADOW: Self = Self(872);
    pub const SHADOW_INNER: Self = Self(873);
    pub const OPACITY: Self = Self(874);
    pub const BLENDING_MODE: Self = Self(875);
    pub const LETTER_CASE_CAPITALIZE: Self = Self(876);
    pub const LINE_HEIGHT: Self = Self(877);
    pub const ADJUSTMENTS_HORIZONTAL: Self = Self(878);
    pub const ACADEMIC_CAP: Self = Self(879);
    pub const ARCHIVE_BOX_ARROW_DOWN: Self = Self(880);
    pub const ARROWS_POINTING_OUT: Self = Self(881);
    pub const ARROWS_POINTING_IN: Self = Self(882);
    pub const ARROWS_RIGHT_LEFT: Self = Self(883);
    pub const ARROWS_UP_DOWN: Self = Self(884);
    pub const BACKSPACE: Self = Self(885);
    pub const BANKNOTES: Self = Self(886);
    pub const BARS_ARROW_DOWN: Self = Self(887);
    pub const BARS_ARROW_UP: Self = Self(888);
    pub const BOLT_SLASH: Self = Self(889);
    pub const BUILDING_LIBRARY: Self = Self(890);
    pub const BUILDING_OFFICE_2: Self = Self(891);
    pub const CHART_BAR_SQUARE: Self = Self(892);
    pub const CLIPBOARD_DOCUMENT_CHECK: Self = Self(893);
    pub const CLIPBOARD_DOCUMENT_LIST: Self = Self(894);
    pub const COMMAND_LINE: Self = Self(895);
    pub const CPU_CHIP: Self = Self(896);
    pub const CUBE_TRANSPARENT: Self = Self(897);
    pub const CURRENCY_DOLLAR: Self = Self(898);
    pub const DOCUMENT_MAGNIFYING_GLASS: Self = Self(899);
    pub const FUNNEL: Self = Self(900);
    pub const QUEUE_LIST: Self = Self(901);
    pub const RECTANGLE_GROUP: Self = Self(902);
    pub const SWATCH: Self = Self(903);
    pub const VIEWFINDER_CIRCLE: Self = Self(904);
    pub const CLOUD_ARROW_UP: Self = Self(905);
    pub const BARE_METAL_SERVER: Self = Self(906);
    pub const BASTION_HOST: Self = Self(907);
    pub const BLOCK_STORAGE: Self = Self(908);
    pub const OBJECT_STORAGE: Self = Self(909);
    pub const CLOUD_SATELLITE: Self = Self(910);
    pub const DATA_VIS_1: Self = Self(911);
    pub const DATA_LINEAGE: Self = Self(912);
    pub const DATA_REFINERY: Self = Self(913);
    pub const DECISION_TREE: Self = Self(914);
    pub const EDGE_NODE: Self = Self(915);
    pub const EDGE_CLUSTER: Self = Self(916);
    pub const EVENT_SCHEDULE: Self = Self(917);
    pub const FLOW_STREAM: Self = Self(918);
    pub const HYBRID_NETWORKING: Self = Self(919);
    pub const IOT_PLATFORM: Self = Self(920);
    pub const MACHINE_LEARNING_MODEL: Self = Self(921);
    pub const MAINFRAME: Self = Self(922);
    pub const MICROSERVICES_1: Self = Self(923);
    pub const MODEL_ALT: Self = Self(924);
    pub const NETWORK_4: Self = Self(925);
    pub const NEURAL_NETWORK: Self = Self(926);
    pub const PIPELINE: Self = Self(927);
    pub const POLICY: Self = Self(928);
    pub const RULE_DRAFT: Self = Self(929);
    pub const SECURITY_SERVICES: Self = Self(930);
    pub const TOPOLOGY_BUS: Self = Self(931);
    pub const VIRTUAL_PRIVATE_CLOUD: Self = Self(932);
    pub const N_3D_SELECT_FACE: Self = Self(933);
    pub const N_3D_SELECT_EDGE: Self = Self(934);
    pub const N_3D_SELECT_POINT: Self = Self(935);
    pub const N_3D_SELECT_SOLID: Self = Self(936);
    pub const N_3D_BRIDGE: Self = Self(937);
    pub const N_3D_DRAFT_ARC: Self = Self(938);
    pub const AR_TAG: Self = Self(939);
    pub const VR_TAG: Self = Self(940);
    pub const COLOR_WHEEL: Self = Self(941);
    pub const CYLINDER: Self = Self(942);
    pub const DEPTH: Self = Self(943);
    pub const DRONE: Self = Self(944);
    pub const GIMBAL: Self = Self(945);
    pub const KEYFRAME_ALIGN_CENTER: Self = Self(946);
    pub const KEYFRAME_POSITION: Self = Self(947);
    pub const LENS: Self = Self(948);
    pub const EASE_CURVE_CONTROL_POINTS: Self = Self(949);
    pub const ORTHOGONAL_VIEW: Self = Self(950);
    pub const PANORAMA_ENLARGE: Self = Self(951);
    pub const PCB: Self = Self(952);
    pub const PERSPECTIVE_VIEW: Self = Self(953);
    pub const PRISM: Self = Self(954);
    pub const PROJECTOR: Self = Self(955);
    pub const RINGS: Self = Self(956);
    pub const SCANNING: Self = Self(957);
    pub const VOICE_SQUARE: Self = Self(958);
    pub const SOUND_HIGH: Self = Self(959);
    pub const MEDIA_VIDEO_LIST: Self = Self(960);
    pub const APERTURE: Self = Self(961);
    pub const AWARD: Self = Self(962);
    pub const CAST: Self = Self(963);
    pub const CHEVRONS_DOWN: Self = Self(964);
    pub const CHEVRONS_LEFT: Self = Self(965);
    pub const CHEVRONS_RIGHT: Self = Self(966);
    pub const CHEVRONS_UP: Self = Self(967);
    pub const CLOUD_LIGHTNING: Self = Self(968);
    pub const CLOUD_RAIN: Self = Self(969);
    pub const COLUMNS: Self = Self(970);
    pub const CORNER_DOWN_RIGHT: Self = Self(971);
    pub const CORNER_UP_LEFT: Self = Self(972);
    pub const DROPLET: Self = Self(973);
    pub const FAST_FORWARD: Self = Self(974);
    pub const REWIND: Self = Self(975);
    pub const FEATHER: Self = Self(976);
    pub const FILM: Self = Self(977);
    pub const LIFE_BUOY: Self = Self(978);
    pub const NAVIGATION_2: Self = Self(979);
    pub const SUNRISE: Self = Self(980);
    pub const THERMOMETER: Self = Self(981);
    pub const TRENDING_UP: Self = Self(982);
    pub const WIND: Self = Self(983);
    pub const SETI_PACKAGE_JSON: Self = Self(984);
    pub const SETI_TOML: Self = Self(985);
    pub const SETI_YAML: Self = Self(986);
    pub const SETI_LOCK: Self = Self(987);
    pub const SETI_MAKEFILE: Self = Self(988);
    pub const SETI_ENV: Self = Self(989);
    pub const SETI_SVG: Self = Self(990);
    pub const SETI_SHADER: Self = Self(991);
    pub const SETI_PROTO: Self = Self(992);
    pub const SETI_CSV: Self = Self(993);
    pub const SETI_LICENSE: Self = Self(994);
    pub const NF_PL_LEFT_HARD: Self = Self(995);
    pub const NF_PL_RIGHT_HARD: Self = Self(996);
    pub const NF_PL_BRANCH: Self = Self(997);
    pub const NF_PL_LINENR: Self = Self(998);
    pub const NF_PL_READONLY: Self = Self(999);
    pub const NF_PL_HOSTNAME: Self = Self(1000);
    pub const NF_SHELL_LAMBDA: Self = Self(1001);
    pub const NF_SHELL_EXIT_OK: Self = Self(1002);
    pub const LANDMARK: Self = Self(1003);
    pub const MOUNTAIN: Self = Self(1004);
    pub const VOLCANO: Self = Self(1005);
    pub const FERRY: Self = Self(1006);
    pub const RAIL_METRO: Self = Self(1007);
    pub const AIRPORT: Self = Self(1008);
    pub const HELIPORT: Self = Self(1009);
    pub const CHARGING_STATION: Self = Self(1010);
    pub const HARBOR: Self = Self(1011);
    pub const LIGHTHOUSE: Self = Self(1012);
    pub const CAMPSITE: Self = Self(1013);
    pub const PARK: Self = Self(1014);
    pub const HOSPITAL: Self = Self(1015);
    pub const BRIDGE: Self = Self(1016);
    pub const WINDMILL: Self = Self(1017);
    pub const OBSERVATION_TOWER: Self = Self(1018);
    pub const AERIALWAY: Self = Self(1019);
    pub const PARKING: Self = Self(1020);
    pub const RECYCLING: Self = Self(1021);
    pub const MONUMENT: Self = Self(1022);
    pub const CASTLE: Self = Self(1023);
    pub const FUEL: Self = Self(1024);
    pub const DAM: Self = Self(1025);
    pub const WATER: Self = Self(1026);
    pub const AB_TESTING: Self = Self(1027);
    pub const ADJUST_VERTICAL: Self = Self(1028);
    pub const BOARD_COLUMN: Self = Self(1029);
    pub const CERTIFICATE: Self = Self(1030);
    pub const CHART_FUNNEL: Self = Self(1031);
    pub const CHAT_BUBBLE_DOTS: Self = Self(1032);
    pub const COMMAND_PALETTE: Self = Self(1033);
    pub const COUPON: Self = Self(1034);
    pub const CURSOR_TEXT: Self = Self(1035);
    pub const DESK_LAMP: Self = Self(1036);
    pub const DIVIDER_LINE: Self = Self(1037);
    pub const DOUBLE_CHECK: Self = Self(1038);
    pub const DRAWER: Self = Self(1039);
    pub const DROPDOWN_MENU: Self = Self(1040);
    pub const GRID_MASONRY: Self = Self(1041);
    pub const KANBAN_CARD: Self = Self(1042);
    pub const KEYBOARD_SHORTCUT: Self = Self(1043);
    pub const MINIPLAYER: Self = Self(1044);
    pub const NOTIFICATION_BADGE: Self = Self(1045);
    pub const SPLIT_CELLS: Self = Self(1046);
    pub const STICKER: Self = Self(1047);
    pub const TIMELINE_VERTICAL: Self = Self(1048);
    pub const GAUGE_HIGH: Self = Self(1049);
    pub const ALIGN_TEXT_BOTH: Self = Self(1050);
    pub const BEZIER: Self = Self(1051);
    pub const ARXIV: Self = Self(1052);
    pub const ORCID: Self = Self(1053);
    pub const DOI: Self = Self(1054);
    pub const PUBMED: Self = Self(1055);
    pub const OPEN_ACCESS: Self = Self(1056);
    pub const BIBTEX: Self = Self(1057);
    pub const CV_ACADEMIC: Self = Self(1058);
    pub const PREPRINT: Self = Self(1059);
    pub const PEER_REVIEW: Self = Self(1060);
    pub const CITATION_GRAPH: Self = Self(1061);
    pub const DATASET_OPEN: Self = Self(1062);
    pub const JUPYTER_BOOK: Self = Self(1063);
    pub const DNA_HELIX: Self = Self(1064);
    pub const RNA_STRAND: Self = Self(1065);
    pub const MICROSCOPE_LAB: Self = Self(1066);
    pub const PETRI_DISH: Self = Self(1067);
    pub const CENTRIFUGE_TUBE: Self = Self(1068);
    pub const FLASK_CONICAL: Self = Self(1069);
    pub const PIPETTE_MICRO: Self = Self(1070);
    pub const PCR_CYCLER: Self = Self(1071);
    pub const BENZENE_RING: Self = Self(1072);
    pub const PROTEIN_FOLD: Self = Self(1073);
    pub const CELL_NUCLEUS: Self = Self(1074);
    pub const WELL_PLATE_96: Self = Self(1075);
    pub const CHROMATOGRAPHY: Self = Self(1076);
    pub const SPECTROMETER: Self = Self(1077);
    pub const OSCILLOSCOPE: Self = Self(1078);
    pub const LOGIC_ANALYZER: Self = Self(1079);
    pub const WAVEFORM_ECG: Self = Self(1080);
    pub const BIOREACTOR: Self = Self(1081);
    pub const IEC_POWER: Self = Self(1082);
    pub const IEC_TOGGLE_POWER: Self = Self(1083);
    pub const IEC_POWER_ON: Self = Self(1084);
    pub const IEC_SLEEP_MODE: Self = Self(1085);
    pub const IEC_POWER_OFF: Self = Self(1086);
    pub const NF_TMUX: Self = Self(1087);
    pub const NF_NEOVIM: Self = Self(1088);
    pub const NF_VIM: Self = Self(1089);
    pub const NF_MICROCHIP: Self = Self(1090);
    pub const NF_SERIAL_PORT: Self = Self(1091);
    pub const NF_USB_PORT: Self = Self(1092);
    pub const NF_FPGA: Self = Self(1093);
    pub const NF_POMODORO: Self = Self(1094);
    pub const NF_LINUX_TUX: Self = Self(1095);
    pub const NF_PL_LEFT_SOFT: Self = Self(1096);
    pub const NF_PL_RIGHT_SOFT: Self = Self(1097);
    pub const NF_GIT_AHEAD: Self = Self(1098);
    pub const NF_SSH_TUNNEL: Self = Self(1099);
    pub const CARBON_DATA_STRUCTURED: Self = Self(1100);
    pub const CARBON_TREE_VIEW_ALT: Self = Self(1101);
    pub const CARBON_FLOW_CONNECTION: Self = Self(1102);
    pub const CARBON_NODE_PLUS: Self = Self(1103);
    pub const CARBON_CHART_SCATTER: Self = Self(1104);
    pub const CARBON_CHART_CANDLESTICK: Self = Self(1105);
    pub const CARBON_CHART_RADAR: Self = Self(1106);
    pub const CARBON_CHART_BOX_PLOT: Self = Self(1107);
    pub const CARBON_CHART_SANKEY: Self = Self(1108);
    pub const CARBON_CHART_TREEMAP: Self = Self(1109);
    pub const CARBON_CHEMISTRY_LAB: Self = Self(1110);
    pub const CARBON_AI_GOVERNANCE: Self = Self(1111);
    pub const CARBON_PROMPT_TEMPLATE: Self = Self(1112);
    pub const CARBON_VECTOR_INDEX: Self = Self(1113);
    pub const CARBON_KUBE_POD: Self = Self(1114);
    pub const CARBON_CONTAINER_REGISTRY: Self = Self(1115);
    pub const CARBON_LOAD_BALANCER: Self = Self(1116);
    pub const CARBON_FIREWALL_SHIELD: Self = Self(1117);
    pub const CARBON_TIMESERIES: Self = Self(1118);
    pub const CARBON_FUNCTION_MATH: Self = Self(1119);
    pub const CARBON_SIGMA_SUM: Self = Self(1120);
    pub const CARBON_TENSOR_GRID: Self = Self(1121);
    pub const CARBON_CALIBRATE: Self = Self(1122);
    pub const CARBON_OBSERVABILITY: Self = Self(1123);
    pub const LAYOUT_DOCK: Self = Self(1124);
    pub const LAYOUT_BOARD_SPLIT: Self = Self(1125);
    pub const LAYOUT_NAVBAR_COLLAPSE: Self = Self(1126);
    pub const LAYOUT_BOTTOMBAR_EXPAND: Self = Self(1127);
    pub const COLUMNS_THREE: Self = Self(1128);
    pub const FREEZE_ROW: Self = Self(1129);
    pub const FREEZE_COLUMN: Self = Self(1130);
    pub const TABLE_IMPORT: Self = Self(1131);
    pub const TABLE_EXPORT: Self = Self(1132);
    pub const TABLE_OPTIONS: Self = Self(1133);
    pub const FILTER_COG: Self = Self(1134);
    pub const SORT_ASC_NUMBERS: Self = Self(1135);
    pub const SORT_DESC_LETTERS: Self = Self(1136);
    pub const BINARY_TREE_2: Self = Self(1137);
    pub const TOPOLOGY_RING: Self = Self(1138);
    pub const TOPOLOGY_STAR: Self = Self(1139);
    pub const GIT_CHERRY_PICK: Self = Self(1140);
    pub const GIT_SQUASH: Self = Self(1141);
    pub const VARIABLE_PLUS: Self = Self(1142);
    pub const BRACKETS_CONTAIN: Self = Self(1143);
    pub const MATH_INTEGRAL: Self = Self(1144);
    pub const MATH_MATRIX: Self = Self(1145);
    pub const GIZMO_3D: Self = Self(1146);
    pub const UV_GRID: Self = Self(1147);
    pub const DOCK_SPLITVIEW: Self = Self(1148);
    pub const DOCK_FLOAT_WINDOW: Self = Self(1149);
    pub const DOCK_POPOUT_WINDOW: Self = Self(1150);
    pub const DOCK_EDGE_PIN: Self = Self(1151);
    pub const PANEL_LEFT_DASHED: Self = Self(1152);
    pub const PANEL_RIGHT_DASHED: Self = Self(1153);
    pub const PANEL_BOTTOM_DASHED: Self = Self(1154);
    pub const TAB_PINNED: Self = Self(1155);
    pub const DIFF_INLINE: Self = Self(1156);
    pub const DIFF_SIDE_BY_SIDE: Self = Self(1157);
    pub const COMPOSER_SPARKLE: Self = Self(1158);
    pub const CONTEXT_AT: Self = Self(1159);
    pub const CODEBASE_INDEX: Self = Self(1160);
    pub const APPLY_PATCH: Self = Self(1161);
    pub const REJECT_PATCH: Self = Self(1162);
    pub const ICON_JSON_SCHEMA: Self = Self(1163);
    pub const ICON_SUBSET_BAG: Self = Self(1164);
    pub const ATOMIC_CSS_ICON: Self = Self(1165);
    pub const SVG_LIBRARY_PACK: Self = Self(1166);
    pub const SVG_DRAG_DROP: Self = Self(1167);
    pub const TAB_FOLDER_LINE: Self = Self(1168);
    pub const TAB_FOLDER_FILL: Self = Self(1169);
    pub const TAB_TERMINAL_LINE: Self = Self(1170);
    pub const TAB_TERMINAL_FILL: Self = Self(1171);
    pub const TAB_DATABASE_LINE: Self = Self(1172);
    pub const TAB_DATABASE_FILL: Self = Self(1173);
    pub const TAB_CPU_LINE: Self = Self(1174);
    pub const TAB_CPU_FILL: Self = Self(1175);
    pub const TAB_COMPASS_LINE: Self = Self(1176);
    pub const TAB_COMPASS_FILL: Self = Self(1177);
    pub const TAB_STACK_LINE: Self = Self(1178);
    pub const TAB_STACK_FILL: Self = Self(1179);
    pub const TAB_FLASK_LINE: Self = Self(1180);
    pub const TAB_FLASK_FILL: Self = Self(1181);
    pub const TAB_BUG_LINE: Self = Self(1182);
    pub const TAB_BUG_FILL: Self = Self(1183);
    pub const OSCILLATOR_SINE: Self = Self(1184);
    pub const OSCILLATOR_SQUARE: Self = Self(1185);
    pub const OSCILLATOR_TRIANGLE: Self = Self(1186);
    pub const OSCILLATOR_SAWTOOTH: Self = Self(1187);
    pub const CSG_UNION: Self = Self(1188);
    pub const CSG_DIFFERENCE: Self = Self(1189);
    pub const CSG_INTERSECTION: Self = Self(1190);
    pub const CSG_XOR: Self = Self(1191);
    pub const ASIC_DIE: Self = Self(1192);
    pub const SILICON_WAFER: Self = Self(1193);
    pub const CHIPLET_3D: Self = Self(1194);
    pub const SERDES_EYE: Self = Self(1195);
    pub const DFE_EQUALIZER: Self = Self(1196);
    pub const CDR_PLL_SYNTH: Self = Self(1197);
    pub const PCIE_BUS: Self = Self(1198);
    pub const CXL_FABRIC: Self = Self(1199);
    pub const UCI_EXPRESS: Self = Self(1200);
    pub const JTAG_TAP: Self = Self(1201);
    pub const CLOCK_TREE: Self = Self(1202);
    pub const TIMING_SLACK: Self = Self(1203);
    pub const LOGIC_GATE_AND: Self = Self(1204);
    pub const LOGIC_GATE_OR: Self = Self(1205);
    pub const LOGIC_GATE_XOR: Self = Self(1206);
    pub const FLIP_FLOP_DFF: Self = Self(1207);
    pub const MUX_TRAPEZOID: Self = Self(1208);
    pub const SCADA_SYNOPTIC: Self = Self(1209);
    pub const PLC_LADDER: Self = Self(1210);
    pub const MODBUS_BUS: Self = Self(1211);
    pub const VAULT_FACET: Self = Self(1212);
    pub const VAULT_SWITCHER: Self = Self(1213);
    pub const WIKILINK_BRACKETS: Self = Self(1214);
    pub const BACKLINKS_INCOMING: Self = Self(1215);
    pub const LINKS_OUTGOING: Self = Self(1216);
    pub const UNLINKED_MENTIONS: Self = Self(1217);
    pub const GRAPH_LOCAL: Self = Self(1218);
    pub const GRAPH_GLOBAL: Self = Self(1219);
    pub const CANVAS_CARD_NODE: Self = Self(1220);
    pub const CANVAS_EDGE_LABEL: Self = Self(1221);
    pub const CANVAS_GROUP_FRAME: Self = Self(1222);
    pub const STACKED_SPINE_TABS: Self = Self(1223);
    pub const RIBBON_RAIL_LEFT: Self = Self(1224);
    pub const DAILY_CALENDAR_NOTE: Self = Self(1225);
    pub const YAML_FRONTMATTER_PROPS: Self = Self(1226);
    pub const CALLOUT_ADMONITION: Self = Self(1227);
    pub const BLOCK_EMBED_TRANSCLUDE: Self = Self(1228);
    pub const TAG_HIERARCHY_HASH: Self = Self(1229);
    pub const HEADING_FOLD_CREASE: Self = Self(1230);
    pub const OUTLINE_TOC_TREE: Self = Self(1231);
    pub const QUICK_SWITCHER_BOLT: Self = Self(1232);
    pub const MARKDOWN_LIVE_PREVIEW: Self = Self(1233);
    pub const KNOWLEDGE_BASE_TABLE: Self = Self(1234);
    pub const VAULT_SYNC_VERIFIED: Self = Self(1235);
    pub const REGISTER_DATABASE: Self = Self(1236);
    pub const REGISTER_BITFIELD: Self = Self(1237);
    pub const ADDRESS_MAP_TABLE: Self = Self(1238);
    pub const SYSTEMRDL_SPEC: Self = Self(1239);
    pub const IPXACT_COMPONENT: Self = Self(1240);
    pub const CSR_ACCESS_RW: Self = Self(1241);
    pub const REGISTER_RESET_VAL: Self = Self(1242);
    pub const HSI_HEADER_GEN: Self = Self(1243);
    pub const NOC_MESH_ROUTER: Self = Self(1244);
    pub const AXI_CROSSBAR: Self = Self(1245);
    pub const APB_AHB_BRIDGE: Self = Self(1246);
    pub const CACHE_COHERENCY: Self = Self(1247);
    pub const MMU_IOMMU_TLB: Self = Self(1248);
    pub const DMA_DESCRIPTOR_RING: Self = Self(1249);
    pub const INTERRUPT_PLIC: Self = Self(1250);
    pub const MAILBOX_SPINLOCK: Self = Self(1251);
    pub const RTL_MODULE_PORT: Self = Self(1252);
    pub const FSM_STATE_BUBBLE: Self = Self(1253);
    pub const PIPELINE_STAGE_REG: Self = Self(1254);
    pub const FIFO_ELASTIC_BUF: Self = Self(1255);
    pub const ARBITER_ROUND_ROBIN: Self = Self(1256);
    pub const ALU_DATAPATH: Self = Self(1257);
    pub const CDC_SYNCHRONIZER: Self = Self(1258);
    pub const CLOCK_GATING_ICG: Self = Self(1259);
    pub const UVM_TESTBENCH: Self = Self(1260);
    pub const UVM_RAL_MIRROR: Self = Self(1261);
    pub const SVA_ASSERTION_PROP: Self = Self(1262);
    pub const FUNCTIONAL_COVERAGE: Self = Self(1263);
    pub const WAVEFORM_CURSOR_DELTA: Self = Self(1264);
    pub const FORMAL_CONE_PROOF: Self = Self(1265);
    pub const VIP_BFM_AGENT: Self = Self(1266);
    pub const REGRESSION_SEED_PASS: Self = Self(1267);
    pub const RTL_SYNTHESIS_GATE: Self = Self(1268);
    pub const LEC_EQUIV_CONE: Self = Self(1269);
    pub const LINT_RULE_WAIVER: Self = Self(1270);
    pub const RDC_RESET_DOMAIN: Self = Self(1271);
    pub const NETLIST_HIERARCHY: Self = Self(1272);
    pub const ECO_PATCH_GATE: Self = Self(1273);
    pub const SRAM_MACRO_COMPILER: Self = Self(1274);
    pub const EFUSE_OTP_ARRAY: Self = Self(1275);
    pub const DFT_SCAN_CHAIN: Self = Self(1276);
    pub const ATPG_FAULT_STUCK: Self = Self(1277);
    pub const MBIST_COLLAR_MEM: Self = Self(1278);
    pub const LBIST_MISR_PRPG: Self = Self(1279);
    pub const BOUNDARY_SCAN_BSDL: Self = Self(1280);
    pub const IJTAG_1687_SIB: Self = Self(1281);
    pub const OCC_ONCHIP_CLOCK: Self = Self(1282);
    pub const SILICON_TRACE_ELA: Self = Self(1283);
    pub const FLOORPLAN_DIE_HALO: Self = Self(1284);
    pub const MACRO_KEEPOUT_GRID: Self = Self(1285);
    pub const STDCELL_ROW_LEGAL: Self = Self(1286);
    pub const CTS_HTREE_SKEW: Self = Self(1287);
    pub const PDN_POWER_STRAPS: Self = Self(1288);
    pub const ROUTING_VIA_STACK: Self = Self(1289);
    pub const DRC_SPACING_CHECK: Self = Self(1290);
    pub const LVS_LAYOUT_SCHEM: Self = Self(1291);
    pub const STA_SETUP_HOLD: Self = Self(1292);
    pub const SDC_CLOCK_CONSTRAINT: Self = Self(1293);
    pub const SPEF_RC_PARASITIC: Self = Self(1294);
    pub const UPF_POWER_DOMAIN: Self = Self(1295);
    pub const IR_DROP_HEATMAP: Self = Self(1296);
    pub const WAFER_MAP_BIN: Self = Self(1297);
    pub const SHMOO_PLOT_VDD_FREQ: Self = Self(1298);
    pub const ATE_PROBE_CARD: Self = Self(1299);

    #[inline]
    pub fn slug(self) -> &'static str {
        ICON_SLUGS.get(self.0 as usize).copied().unwrap_or("add")
    }
}

pub static ICON_SLUGS: &[&str; 1300] = &[
    "add",
    "lightbulb",
    "repo",
    "repo-forked",
    "git-pull-request",
    "record-keys",
    "tag",
    "person",
    "source-control",
    "mirror",
    "star-empty",
    "comment",
    "warning",
    "search",
    "sign-out",
    "sign-in",
    "eye",
    "circle-filled",
    "primitive-square",
    "edit",
    "info",
    "lock",
    "close",
    "sync",
    "desktop-download",
    "beaker",
    "vm",
    "file",
    "ellipsis",
    "reply",
    "organization",
    "new-file",
    "new-folder",
    "trash",
    "history",
    "folder",
    "terminal",
    "symbol-event",
    "error",
    "symbol-variable",
    "symbol-array",
    "symbol-namespace",
    "symbol-method",
    "symbol-boolean",
    "symbol-numeric",
    "symbol-structure",
    "symbol-parameter",
    "symbol-key",
    "go-to-file",
    "symbol-enum",
    "symbol-ruler",
    "activate-breakpoints",
    "archive",
    "arrow-both",
    "arrow-down",
    "arrow-left",
    "arrow-right",
    "arrow-small-down",
    "arrow-small-left",
    "arrow-small-right",
    "arrow-small-up",
    "arrow-up",
    "bell",
    "bold",
    "book",
    "bookmark",
    "debug-breakpoint-conditional-unverified",
    "debug-breakpoint-conditional",
    "debug-breakpoint-data-unverified",
    "debug-breakpoint-data",
    "debug-breakpoint-log-unverified",
    "debug-breakpoint-log",
    "briefcase",
    "broadcast",
    "browser",
    "bug",
    "calendar",
    "case-sensitive",
    "check",
    "checklist",
    "chevron-down",
    "chevron-left",
    "chevron-right",
    "chevron-up",
    "chrome-close",
    "chrome-maximize",
    "chrome-minimize",
    "chrome-restore",
    "circle",
    "circle-slash",
    "circuit-board",
    "clear-all",
    "clippy",
    "close-all",
    "cloud-download",
    "cloud-upload",
    "code",
    "collapse-all",
    "color-mode",
    "comment-discussion",
    "credit-card",
    "dash",
    "dashboard",
    "database",
    "debug-continue",
    "debug-disconnect",
    "debug-pause",
    "debug-restart",
    "debug-start",
    "debug-step-into",
    "debug-step-out",
    "debug-step-over",
    "debug-stop",
    "debug",
    "device-camera-video",
    "device-camera",
    "device-mobile",
    "diff-added",
    "diff-ignored",
    "diff-modified",
    "diff-removed",
    "diff-renamed",
    "diff",
    "discard",
    "editor-layout",
    "empty-window",
    "exclude",
    "extensions",
    "eye-closed",
    "file-binary",
    "file-code",
    "file-media",
    "file-pdf",
    "file-submodule",
    "file-symlink-directory",
    "file-symlink-file",
    "file-zip",
    "files",
    "filter",
    "flame",
    "fold-down",
    "fold-up",
    "fold",
    "folder-active",
    "folder-opened",
    "gear",
    "gift",
    "gist-secret",
    "git-commit",
    "git-compare",
    "git-merge",
    "globe",
    "grabber",
    "graph",
    "gripper",
    "heart",
    "home",
    "horizontal-rule",
    "hubot",
    "inbox",
    "issue-reopened",
    "issues",
    "italic",
    "jersey",
    "json",
    "kebab-vertical",
    "key",
    "law",
    "lightbulb-autofix",
    "link-external",
    "link",
    "list-ordered",
    "list-unordered",
    "live-share",
    "loading",
    "location",
    "mail-read",
    "mail",
    "markdown",
    "megaphone",
    "mention",
    "milestone",
    "mortar-board",
    "move",
    "multiple-windows",
    "mute",
    "no-newline",
    "note",
    "octoface",
    "open-preview",
    "package",
    "paintcan",
    "pin",
    "play",
    "plug",
    "preserve-case",
    "preview",
    "project",
    "pulse",
    "question",
    "quote",
    "radio-tower",
    "reactions",
    "references",
    "refresh",
    "regex",
    "remote-explorer",
    "remote",
    "remove",
    "replace-all",
    "replace",
    "repo-clone",
    "repo-force-push",
    "repo-pull",
    "repo-push",
    "report",
    "request-changes",
    "rocket",
    "root-folder-opened",
    "root-folder",
    "rss",
    "save-all",
    "save-as",
    "save",
    "screen-full",
    "screen-normal",
    "search-stop",
    "server",
    "settings-gear",
    "settings",
    "shield",
    "smiley",
    "sort-precedence",
    "split-horizontal",
    "split-vertical",
    "squirrel",
    "star-full",
    "star-half",
    "symbol-class",
    "symbol-color",
    "symbol-constant",
    "symbol-enum-member",
    "symbol-field",
    "symbol-file",
    "symbol-interface",
    "symbol-keyword",
    "symbol-misc",
    "symbol-operator",
    "symbol-property",
    "symbol-snippet",
    "tasklist",
    "telescope",
    "text-size",
    "three-bars",
    "thumbsdown",
    "thumbsup",
    "tools",
    "triangle-down",
    "triangle-left",
    "triangle-right",
    "triangle-up",
    "unfold",
    "unlock",
    "unmute",
    "unverified",
    "verified",
    "versions",
    "vm-active",
    "vm-outline",
    "vm-running",
    "watch",
    "whitespace",
    "whole-word",
    "window",
    "word-wrap",
    "zoom-in",
    "zoom-out",
    "list-filter",
    "list-flat",
    "list-selection",
    "list-tree",
    "debug-breakpoint-function-unverified",
    "debug-breakpoint-function",
    "debug-stackframe-active",
    "circle-small-filled",
    "debug-stackframe",
    "debug-breakpoint-unsupported",
    "symbol-string",
    "debug-reverse-continue",
    "debug-step-back",
    "debug-restart-frame",
    "debug-alt",
    "call-incoming",
    "call-outgoing",
    "menu",
    "expand-all",
    "feedback",
    "group-by-ref-type",
    "ungroup-by-ref-type",
    "account",
    "bell-dot",
    "debug-console",
    "library",
    "output",
    "run-all",
    "sync-ignored",
    "pinned",
    "server-process",
    "server-environment",
    "pass",
    "stop-circle",
    "play-circle",
    "record",
    "debug-alt-small",
    "vm-connect",
    "cloud",
    "merge",
    "export",
    "graph-left",
    "magnet",
    "notebook",
    "redo",
    "check-all",
    "pinned-dirty",
    "pass-filled",
    "circle-large-filled",
    "circle-large",
    "combine",
    "table",
    "variable-group",
    "type-hierarchy",
    "type-hierarchy-sub",
    "type-hierarchy-super",
    "git-pull-request-create",
    "run-above",
    "run-below",
    "notebook-template",
    "debug-rerun",
    "workspace-trusted",
    "workspace-untrusted",
    "workspace-unknown",
    "terminal-cmd",
    "terminal-debian",
    "terminal-linux",
    "terminal-powershell",
    "terminal-tmux",
    "terminal-ubuntu",
    "terminal-bash",
    "arrow-swap",
    "copy",
    "person-add",
    "filter-filled",
    "wand",
    "debug-line-by-line",
    "inspect",
    "layers",
    "layers-dot",
    "layers-active",
    "compass",
    "compass-dot",
    "compass-active",
    "issue-draft",
    "git-pull-request-closed",
    "git-pull-request-draft",
    "debug-all",
    "debug-coverage",
    "run-errors",
    "folder-library",
    "debug-continue-small",
    "beaker-stop",
    "graph-line",
    "graph-scatter",
    "pie-chart",
    "bracket-dot",
    "bracket-error",
    "lock-small",
    "verified-filled",
    "newline",
    "layout",
    "layout-activitybar-left",
    "layout-activitybar-right",
    "layout-panel-left",
    "layout-panel-center",
    "layout-panel-justify",
    "layout-panel-right",
    "layout-panel",
    "layout-sidebar-left",
    "layout-sidebar-right",
    "layout-statusbar",
    "layout-menubar",
    "layout-centered",
    "target",
    "indent",
    "record-small",
    "error-small",
    "arrow-circle-down",
    "arrow-circle-left",
    "arrow-circle-right",
    "arrow-circle-up",
    "layout-sidebar-right-off",
    "layout-panel-off",
    "layout-sidebar-left-off",
    "blank",
    "heart-filled",
    "map",
    "map-filled",
    "circle-small",
    "bell-slash",
    "bell-slash-dot",
    "comment-unresolved",
    "git-pull-request-go-to-changes",
    "git-pull-request-new-changes",
    "search-fuzzy",
    "comment-draft",
    "send",
    "sparkle",
    "insert",
    "mic",
    "thumbsdown-filled",
    "thumbsup-filled",
    "coffee",
    "snake",
    "game",
    "vr",
    "chip",
    "piano",
    "music",
    "mic-filled",
    "repo-fetch",
    "lightbulb-sparkle",
    "robot",
    "sparkle-filled",
    "diff-multiple",
    "surround-with",
    "share",
    "git-stash",
    "git-stash-apply",
    "git-stash-pop",
    "code-oss",
    "run-coverage",
    "run-all-coverage",
    "coverage",
    "map-vertical",
    "map-vertical-filled",
    "go-to-search",
    "percentage",
    "git-fetch",
    "add-small",
    "agent",
    "arrow-circle-up-sparkle",
    "ask",
    "attach",
    "build",
    "chat-export",
    "chat-import",
    "chat-sparkle",
    "chat-sparkle-error",
    "chat-sparkle-warning",
    "clockface",
    "close-small",
    "cloud-small",
    "code-review",
    "collection",
    "collection-small",
    "comment-discussion-quote",
    "comment-discussion-sparkle",
    "compare",
    "cursor",
    "debug-connected",
    "developer-tools",
    "diff-single",
    "download",
    "edit-code",
    "edit-session",
    "edit-sparkle",
    "eraser",
    "extensions-large",
    "file-text",
    "fish1-happy",
    "fish1-neutral",
    "fish1-sad",
    "fish1-very-sad",
    "fish2-happy",
    "fish2-neutral",
    "fish2-sad",
    "fish2-very-sad",
    "fish3-happy",
    "fish3-neutral",
    "fish3-sad",
    "fish3-very-sad",
    "fish4-happy",
    "fish4-neutral",
    "fish4-sad",
    "fish4-very-sad",
    "flag",
    "forward",
    "gist",
    "git-branch",
    "git-branch-changes",
    "git-branch-checkout",
    "git-branch-conflicts",
    "git-branch-staged-changes",
    "git-pull-request-comment",
    "git-pull-request-done",
    "git-pull-request-error",
    "go-to-editing-session",
    "gripper-corner",
    "important",
    "index-zero",
    "keyboard-tab",
    "keyboard-tab-above",
    "keyboard-tab-below",
    "layout-density-compact",
    "layout-density-default",
    "layout-panel-dock",
    "layout-sidebar-left-dock",
    "layout-sidebar-right-dock",
    "lightbulb-empty",
    "mcp",
    "merge-into",
    "metered-connection",
    "mic-download",
    "mic-off",
    "microsoft",
    "new-collection",
    "new-session",
    "open-in-product",
    "open-in-window",
    "person-voice",
    "person-voice-filled",
    "quotes",
    "remove-small",
    "rename",
    "repo-pinned",
    "repo-selected",
    "report-question",
    "right-panel-hide",
    "right-panel-show",
    "run-with-deps",
    "screen-cut",
    "search-large",
    "search-sparkle",
    "send-to-remote-agent",
    "session-in-progress",
    "share-window",
    "skip",
    "strikethrough",
    "symbol-method-arrow",
    "terminal-git-bash",
    "terminal-secure",
    "thinking",
    "trophy",
    "unarchive",
    "unpin",
    "vm-pending",
    "vm-small",
    "voice-mode",
    "voice-mode-download",
    "window-active",
    "worktree",
    "worktree-small",
    "add-compact",
    "agent-compact",
    "arrow-up-compact",
    "ask-compact",
    "attach-compact",
    "beaker-compact",
    "book-compact",
    "check-compact",
    "checklist-compact",
    "chevron-down-compact",
    "chevron-left-compact",
    "chevron-right-compact",
    "chevron-up-compact",
    "circle-filled-compact",
    "circle-slash-compact",
    "circle-small-filled-compact",
    "close-compact",
    "cloud-compact",
    "cloud-download-compact",
    "cloud-upload-compact",
    "collapse-all-compact",
    "comment-compact",
    "comment-unresolved-compact",
    "debug-connected-compact",
    "debug-disconnect-compact",
    "edit-compact",
    "error-compact",
    "file-media-compact",
    "folder-compact",
    "folder-opened-compact",
    "gear-compact",
    "git-branch-compact",
    "important-compact",
    "library-compact",
    "lightbulb-compact",
    "loading-compact",
    "mic-compact",
    "mic-download-compact",
    "mic-off-compact",
    "pass-compact",
    "pass-filled-compact",
    "person-voice-compact",
    "person-voice-filled-compact",
    "project-compact",
    "record-keys-compact",
    "refresh-compact",
    "remote-compact",
    "repo-compact",
    "repo-forked-compact",
    "rocket-compact",
    "run-compact",
    "search-compact",
    "session-in-progress-compact",
    "settings-compact",
    "shield-compact",
    "sparkle-compact",
    "symbol-color-compact",
    "sync-compact",
    "terminal-compact",
    "vm-compact",
    "voice-mode-compact",
    "voice-mode-download-compact",
    "warning-compact",
    "window-compact",
    "worktree-compact",
    "marvell",
    "marvell-odsp",
    "marvell-ara",
    "marvell-nova",
    "marvell-spica",
    "marvell-orion",
    "marvell-aquila",
    "marvell-colorz",
    "marvell-alaska-phy",
    "marvell-alaska-aec",
    "marvell-alaska-pcie",
    "marvell-teralynx",
    "marvell-structera",
    "marvell-octeon",
    "marvell-sipho-3d",
    "marvell-custom-xpu",
    "marvell-cpc",
    "inphi-heritage",
    "eye-nrz",
    "eye-pam4",
    "eye-pam6",
    "eye-pam8",
    "waveform-nrz",
    "waveform-pam4",
    "waveform-pam6",
    "constellation-16qam",
    "gearbox-nrz-pam4",
    "gray-code-mapper",
    "rlm-linearity",
    "tdecq-eye-mask",
    "bathtub-ber",
    "ber-waterfall",
    "nyquist-insertion-loss",
    "jitter-histogram",
    "serdes-diff-pair",
    "snr-margin-gauge",
    "dsp-adc-sar",
    "dsp-dac-tx",
    "dsp-ctle",
    "dsp-ffe-taps",
    "dsp-dfe-loop",
    "dsp-mlsd-trellis",
    "dsp-cdr-pll",
    "fec-concatenated",
    "fec-syndrome-bin",
    "xbar-8x8",
    "prbs-generator",
    "loopback-host-line",
    "an-lt-handshake",
    "retimer-clock-clean",
    "ptp-1588-sync",
    "macsec-line-crypto",
    "reflection-canceller",
    "cmis-i2c-telemetry",
    "tia-amplifier",
    "laser-modulator-driver",
    "cw-laser-source",
    "mzm-ring-modulator",
    "pd-photodiode-array",
    "wdm-8lambda-mux",
    "osfp-1600g-module",
    "qsfp-dd-module",
    "lpo-linear-optics",
    "tro-lro-optics",
    "cpo-copackaged-optics",
    "npo-near-packaged",
    "aec-active-cable",
    "dac-backplane-trace",
    "ualink-scaleup-mesh",
    "pcie-retimer-lane",
    "cxl-memory-pool",
    "roce-ib-xdr-fabric",
    "dag-pipeline",
    "swimlane-board",
    "petri-token",
    "bipartite-bridge",
    "pen-tool",
    "bezier-curve",
    "pen-tool-plus",
    "pen-tool-minus",
    "lasso",
    "polygon-lasso",
    "magic-wand",
    "pipette",
    "brush",
    "spray-can",
    "stamp",
    "bandage",
    "paint-bucket",
    "gradient",
    "crop",
    "slice",
    "scissors",
    "artboard",
    "grid-dots",
    "crosshair",
    "perspective",
    "blend",
    "border-radius",
    "line-weight",
    "align-start-vertical",
    "align-center-vertical",
    "align-end-vertical",
    "align-start-horizontal",
    "align-center-horizontal",
    "align-end-horizontal",
    "align-horizontal-space-around",
    "align-vertical-space-around",
    "squares-unite",
    "squares-subtract",
    "squares-intersect",
    "squares-exclude",
    "squares-divide",
    "flip-horizontal",
    "flip-vertical",
    "rotate-cw",
    "rotate-ccw",
    "scaling",
    "skew-x",
    "layout-list",
    "cube",
    "axis-3d",
    "orbit",
    "orthographic",
    "extrude-face",
    "fillet",
    "revolve",
    "boolean-3d",
    "uv-unwrap",
    "bone",
    "vertex-snap",
    "edge-loop",
    "face-normals",
    "voxels",
    "point-cloud",
    "sphere",
    "hemisphere",
    "frustum",
    "sliders-vertical",
    "dialpad",
    "audio-waveform",
    "keyboard-music",
    "metronome",
    "audio-lines",
    "wave-sine",
    "logic-edge-rise",
    "logic-edge-fall",
    "bus-bundle",
    "wave-square",
    "trigger-threshold",
    "playhead",
    "keyframe",
    "ease-in-out",
    "scissors-line-dashed",
    "ripple-trim",
    "timecode",
    "loop-region",
    "headphones",
    "heading-1",
    "heading-2",
    "heading-3",
    "underline",
    "subscript",
    "superscript",
    "pilcrow",
    "align-left",
    "align-center",
    "align-right",
    "align-justify",
    "text-quote",
    "callout",
    "slash",
    "list-collapse",
    "row-insert-bottom",
    "column-insert-right",
    "merge-cells-horizontal",
    "sigma",
    "asterisk",
    "key-round",
    "fingerprint",
    "shield-check",
    "api-gateway",
    "webhook",
    "gpu",
    "memory-stick",
    "hard-drive",
    "container",
    "boxes",
    "network",
    "brick-wall",
    "qr-code",
    "barcode",
    "nfc",
    "wifi",
    "battery-charging",
    "sun",
    "moon",
    "chart-candlestick",
    "chart-area",
    "radar",
    "gauge",
    "toggle-right",
    "toggle-left",
    "segmented-control",
    "breadcrumbs",
    "kanban",
    "chart-gantt",
    "mind-map",
    "command",
    "option",
    "arrow-big-up",
    "mouse-pointer-click",
    "hand",
    "pushpin",
    "sparkles",
    "receipt",
    "wallet",
    "wand-sparkles",
    "panel-bottom-open",
    "panel-bottom-close",
    "picture-in-picture-2",
    "upload",
    "box-select",
    "square-terminal",
    "component-1",
    "component-2",
    "component-instance",
    "component-boolean",
    "component-placeholder",
    "tokens",
    "dimensions",
    "aspect-ratio",
    "margin",
    "padding",
    "border-all",
    "border-split",
    "border-dashed",
    "border-dotted",
    "corners",
    "section",
    "view-grid",
    "view-vertical",
    "view-horizontal",
    "mixer-horizontal",
    "mask-on",
    "mask-off",
    "shadow",
    "shadow-inner",
    "opacity",
    "blending-mode",
    "letter-case-capitalize",
    "line-height",
    "adjustments-horizontal",
    "academic-cap",
    "archive-box-arrow-down",
    "arrows-pointing-out",
    "arrows-pointing-in",
    "arrows-right-left",
    "arrows-up-down",
    "backspace",
    "banknotes",
    "bars-arrow-down",
    "bars-arrow-up",
    "bolt-slash",
    "building-library",
    "building-office-2",
    "chart-bar-square",
    "clipboard-document-check",
    "clipboard-document-list",
    "command-line",
    "cpu-chip",
    "cube-transparent",
    "currency-dollar",
    "document-magnifying-glass",
    "funnel",
    "queue-list",
    "rectangle-group",
    "swatch",
    "viewfinder-circle",
    "cloud-arrow-up",
    "bare-metal-server",
    "bastion-host",
    "block-storage",
    "object-storage",
    "cloud-satellite",
    "data-vis-1",
    "data-lineage",
    "data-refinery",
    "decision-tree",
    "edge-node",
    "edge-cluster",
    "event-schedule",
    "flow-stream",
    "hybrid-networking",
    "iot-platform",
    "machine-learning-model",
    "mainframe",
    "microservices-1",
    "model-alt",
    "network-4",
    "neural-network",
    "pipeline",
    "policy",
    "rule-draft",
    "security-services",
    "topology-bus",
    "virtual-private-cloud",
    "3d-select-face",
    "3d-select-edge",
    "3d-select-point",
    "3d-select-solid",
    "3d-bridge",
    "3d-draft-arc",
    "ar-tag",
    "vr-tag",
    "color-wheel",
    "cylinder",
    "depth",
    "drone",
    "gimbal",
    "keyframe-align-center",
    "keyframe-position",
    "lens",
    "ease-curve-control-points",
    "orthogonal-view",
    "panorama-enlarge",
    "pcb",
    "perspective-view",
    "prism",
    "projector",
    "rings",
    "scanning",
    "voice-square",
    "sound-high",
    "media-video-list",
    "aperture",
    "award",
    "cast",
    "chevrons-down",
    "chevrons-left",
    "chevrons-right",
    "chevrons-up",
    "cloud-lightning",
    "cloud-rain",
    "columns",
    "corner-down-right",
    "corner-up-left",
    "droplet",
    "fast-forward",
    "rewind",
    "feather",
    "film",
    "life-buoy",
    "navigation-2",
    "sunrise",
    "thermometer",
    "trending-up",
    "wind",
    "seti-package-json",
    "seti-toml",
    "seti-yaml",
    "seti-lock",
    "seti-makefile",
    "seti-env",
    "seti-svg",
    "seti-shader",
    "seti-proto",
    "seti-csv",
    "seti-license",
    "nf-pl-left-hard",
    "nf-pl-right-hard",
    "nf-pl-branch",
    "nf-pl-linenr",
    "nf-pl-readonly",
    "nf-pl-hostname",
    "nf-shell-lambda",
    "nf-shell-exit-ok",
    "landmark",
    "mountain",
    "volcano",
    "ferry",
    "rail-metro",
    "airport",
    "heliport",
    "charging-station",
    "harbor",
    "lighthouse",
    "campsite",
    "park",
    "hospital",
    "bridge",
    "windmill",
    "observation-tower",
    "aerialway",
    "parking",
    "recycling",
    "monument",
    "castle",
    "fuel",
    "dam",
    "water",
    "ab-testing",
    "adjust-vertical",
    "board-column",
    "certificate",
    "chart-funnel",
    "chat-bubble-dots",
    "command-palette",
    "coupon",
    "cursor-text",
    "desk-lamp",
    "divider-line",
    "double-check",
    "drawer",
    "dropdown-menu",
    "grid-masonry",
    "kanban-card",
    "keyboard-shortcut",
    "miniplayer",
    "notification-badge",
    "split-cells",
    "sticker",
    "timeline-vertical",
    "gauge-high",
    "align-text-both",
    "bezier",
    "arxiv",
    "orcid",
    "doi",
    "pubmed",
    "open-access",
    "bibtex",
    "cv-academic",
    "preprint",
    "peer-review",
    "citation-graph",
    "dataset-open",
    "jupyter-book",
    "dna-helix",
    "rna-strand",
    "microscope-lab",
    "petri-dish",
    "centrifuge-tube",
    "flask-conical",
    "pipette-micro",
    "pcr-cycler",
    "benzene-ring",
    "protein-fold",
    "cell-nucleus",
    "well-plate-96",
    "chromatography",
    "spectrometer",
    "oscilloscope",
    "logic-analyzer",
    "waveform-ecg",
    "bioreactor",
    "iec-power",
    "iec-toggle-power",
    "iec-power-on",
    "iec-sleep-mode",
    "iec-power-off",
    "nf-tmux",
    "nf-neovim",
    "nf-vim",
    "nf-microchip",
    "nf-serial-port",
    "nf-usb-port",
    "nf-fpga",
    "nf-pomodoro",
    "nf-linux-tux",
    "nf-pl-left-soft",
    "nf-pl-right-soft",
    "nf-git-ahead",
    "nf-ssh-tunnel",
    "carbon-data-structured",
    "carbon-tree-view-alt",
    "carbon-flow-connection",
    "carbon-node-plus",
    "carbon-chart-scatter",
    "carbon-chart-candlestick",
    "carbon-chart-radar",
    "carbon-chart-box-plot",
    "carbon-chart-sankey",
    "carbon-chart-treemap",
    "carbon-chemistry-lab",
    "carbon-ai-governance",
    "carbon-prompt-template",
    "carbon-vector-index",
    "carbon-kube-pod",
    "carbon-container-registry",
    "carbon-load-balancer",
    "carbon-firewall-shield",
    "carbon-timeseries",
    "carbon-function-math",
    "carbon-sigma-sum",
    "carbon-tensor-grid",
    "carbon-calibrate",
    "carbon-observability",
    "layout-dock",
    "layout-board-split",
    "layout-navbar-collapse",
    "layout-bottombar-expand",
    "columns-three",
    "freeze-row",
    "freeze-column",
    "table-import",
    "table-export",
    "table-options",
    "filter-cog",
    "sort-asc-numbers",
    "sort-desc-letters",
    "binary-tree-2",
    "topology-ring",
    "topology-star",
    "git-cherry-pick",
    "git-squash",
    "variable-plus",
    "brackets-contain",
    "math-integral",
    "math-matrix",
    "gizmo-3d",
    "uv-grid",
    "dock-splitview",
    "dock-float-window",
    "dock-popout-window",
    "dock-edge-pin",
    "panel-left-dashed",
    "panel-right-dashed",
    "panel-bottom-dashed",
    "tab-pinned",
    "diff-inline",
    "diff-side-by-side",
    "composer-sparkle",
    "context-at",
    "codebase-index",
    "apply-patch",
    "reject-patch",
    "icon-json-schema",
    "icon-subset-bag",
    "atomic-css-icon",
    "svg-library-pack",
    "svg-drag-drop",
    "tab-folder-line",
    "tab-folder-fill",
    "tab-terminal-line",
    "tab-terminal-fill",
    "tab-database-line",
    "tab-database-fill",
    "tab-cpu-line",
    "tab-cpu-fill",
    "tab-compass-line",
    "tab-compass-fill",
    "tab-stack-line",
    "tab-stack-fill",
    "tab-flask-line",
    "tab-flask-fill",
    "tab-bug-line",
    "tab-bug-fill",
    "oscillator-sine",
    "oscillator-square",
    "oscillator-triangle",
    "oscillator-sawtooth",
    "csg-union",
    "csg-difference",
    "csg-intersection",
    "csg-xor",
    "asic-die",
    "silicon-wafer",
    "chiplet-3d",
    "serdes-eye",
    "dfe-equalizer",
    "cdr-pll-synth",
    "pcie-bus",
    "cxl-fabric",
    "uci-express",
    "jtag-tap",
    "clock-tree",
    "timing-slack",
    "logic-gate-and",
    "logic-gate-or",
    "logic-gate-xor",
    "flip-flop-dff",
    "mux-trapezoid",
    "scada-synoptic",
    "plc-ladder",
    "modbus-bus",
    "vault-facet",
    "vault-switcher",
    "wikilink-brackets",
    "backlinks-incoming",
    "links-outgoing",
    "unlinked-mentions",
    "graph-local",
    "graph-global",
    "canvas-card-node",
    "canvas-edge-label",
    "canvas-group-frame",
    "stacked-spine-tabs",
    "ribbon-rail-left",
    "daily-calendar-note",
    "yaml-frontmatter-props",
    "callout-admonition",
    "block-embed-transclude",
    "tag-hierarchy-hash",
    "heading-fold-crease",
    "outline-toc-tree",
    "quick-switcher-bolt",
    "markdown-live-preview",
    "knowledge-base-table",
    "vault-sync-verified",
    "register-database",
    "register-bitfield",
    "address-map-table",
    "systemrdl-spec",
    "ipxact-component",
    "csr-access-rw",
    "register-reset-val",
    "hsi-header-gen",
    "noc-mesh-router",
    "axi-crossbar",
    "apb-ahb-bridge",
    "cache-coherency",
    "mmu-iommu-tlb",
    "dma-descriptor-ring",
    "interrupt-plic",
    "mailbox-spinlock",
    "rtl-module-port",
    "fsm-state-bubble",
    "pipeline-stage-reg",
    "fifo-elastic-buf",
    "arbiter-round-robin",
    "alu-datapath",
    "cdc-synchronizer",
    "clock-gating-icg",
    "uvm-testbench",
    "uvm-ral-mirror",
    "sva-assertion-prop",
    "functional-coverage",
    "waveform-cursor-delta",
    "formal-cone-proof",
    "vip-bfm-agent",
    "regression-seed-pass",
    "rtl-synthesis-gate",
    "lec-equiv-cone",
    "lint-rule-waiver",
    "rdc-reset-domain",
    "netlist-hierarchy",
    "eco-patch-gate",
    "sram-macro-compiler",
    "efuse-otp-array",
    "dft-scan-chain",
    "atpg-fault-stuck",
    "mbist-collar-mem",
    "lbist-misr-prpg",
    "boundary-scan-bsdl",
    "ijtag-1687-sib",
    "occ-onchip-clock",
    "silicon-trace-ela",
    "floorplan-die-halo",
    "macro-keepout-grid",
    "stdcell-row-legal",
    "cts-htree-skew",
    "pdn-power-straps",
    "routing-via-stack",
    "drc-spacing-check",
    "lvs-layout-schem",
    "sta-setup-hold",
    "sdc-clock-constraint",
    "spef-rc-parasitic",
    "upf-power-domain",
    "ir-drop-heatmap",
    "wafer-map-bin",
    "shmoo-plot-vdd-freq",
    "ate-probe-card"
];

#[derive(Clone, Copy, PartialEq)]
pub enum Gui3IconSlot { Standard, Compact, Status, Activity }

#[component]
pub fn Gui3Icon(
    icon: IconId,
    size_px: Option<u16>,
    #[props(default = Gui3IconSlot::Standard)] slot: Gui3IconSlot,
    #[props(default = false)] spin: bool,
    #[props(default = "")] label: &'static str,
    #[props(default = "")] class_name: &'static str,
) -> Element {
    let slug = icon.slug();
    let spin_cls = if spin { " icon-spin codicon-modifier-spin" } else { "" };
    let extra_cls = if class_name.is_empty() { "" } else { class_name };
    let cls = format!("gui3-icon codicon codicon-{slug} i-atlas-{slug}{spin_cls} {extra_cls}");
    let slot_name = match slot {
        Gui3IconSlot::Standard => "standard",
        Gui3IconSlot::Compact => "compact",
        Gui3IconSlot::Status => "status",
        Gui3IconSlot::Activity => "activity",
    };
    let style_val = size_px.map(|px| format!("--gui3-icon-px:{px}px")).unwrap_or_default();

    if label.is_empty() {
        rsx! { i { class: "{cls}", style: "{style_val}", "data-gui3-icon-slot": "{slot_name}", "aria-hidden": "true" } }
    } else {
        rsx! { i { class: "{cls}", style: "{style_val}", "data-gui3-icon-slot": "{slot_name}", role: "img", "aria-label": "{label}" } }
    }
}
