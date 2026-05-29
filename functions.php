<?php
/**
 * Govoid Theme Functions
 *
 * @package govoid
 * @version 1.0.0
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'GOVOID_VERSION', '1.0.0' );
define( 'GOVOID_DIR', get_template_directory() );
define( 'GOVOID_URI', get_template_directory_uri() );

/* ============================================================
   THEME SETUP
   ============================================================ */
function govoid_setup() {
	// Make theme available for translation
	load_theme_textdomain( 'govoid', GOVOID_DIR . '/languages' );

	// Add default posts and comments RSS feed links to head
	add_theme_support( 'automatic-feed-links' );

	// Post title tag
	add_theme_support( 'title-tag' );

	// Post thumbnails
	add_theme_support( 'post-thumbnails' );

	// HTML5
	add_theme_support(
		'html5',
		array( 'comment-list', 'comment-form', 'search-form', 'gallery', 'caption', 'style', 'script' )
	);

	// Responsive embeds
	add_theme_support( 'responsive-embeds' );

	// Block styles
	add_theme_support( 'wp-block-styles' );

	// Editor styles
	add_theme_support( 'editor-styles' );
	add_editor_style( 'style.css' );

	// Register nav menus
	register_nav_menus(
		array(
			'primary' => esc_html__( 'Menú principal', 'govoid' ),
			'footer'  => esc_html__( 'Menú del pie', 'govoid' ),
		)
	);
}
add_action( 'after_setup_theme', 'govoid_setup' );

/* ============================================================
   ENQUEUE SCRIPTS & STYLES
   ============================================================ */
function govoid_enqueue_assets() {
	// Main stylesheet
	wp_enqueue_style(
		'govoid-style',
		get_stylesheet_uri(),
		array(),
		GOVOID_VERSION
	);

	// Theme JS
	wp_enqueue_script(
		'govoid-theme',
		GOVOID_URI . '/assets/js/theme.js',
		array(),
		GOVOID_VERSION,
		array( 'strategy' => 'defer', 'in_footer' => true )
	);

	// Inline script: apply stored theme before body renders (prevent FOUC)
	wp_add_inline_script(
		'govoid-theme',
		'(function(){try{var t=localStorage.getItem("govoid-theme");if(t)document.body.setAttribute("data-theme",t);}catch(e){}}());',
		'before'
	);
}
add_action( 'wp_enqueue_scripts', 'govoid_enqueue_assets' );

/* ============================================================
   READING TIME (exposed via filter for templates)
   ============================================================ */
function govoid_reading_time( int $post_id = 0 ): string {
	if ( ! $post_id ) {
		$post_id = get_the_ID();
	}
	$content = get_post_field( 'post_content', $post_id );
	$word_count = str_word_count( wp_strip_all_tags( $content ) );
	$minutes = max( 1, (int) round( $word_count / 200 ) );
	/* translators: %d: number of reading minutes */
	return sprintf( esc_html__( '~%d min', 'govoid' ), $minutes );
}

/* ============================================================
   BLOCK PATTERNS REGISTRATION
   ============================================================ */
function govoid_register_pattern_categories() {
	register_block_pattern_category(
		'govoid',
		array( 'label' => esc_html__( 'Govoid', 'govoid' ) )
	);
	register_block_pattern_category(
		'govoid-posts',
		array( 'label' => esc_html__( 'Govoid: Entradas', 'govoid' ) )
	);
	register_block_pattern_category(
		'govoid-footer',
		array( 'label' => esc_html__( 'Govoid: Footer', 'govoid' ) )
	);
}
add_action( 'init', 'govoid_register_pattern_categories' );

/* ============================================================
   CUSTOM EXCERPT LENGTH
   ============================================================ */
function govoid_excerpt_length( int $length ): int {
	return 35;
}
add_filter( 'excerpt_length', 'govoid_excerpt_length', 999 );

function govoid_excerpt_more( string $more ): string {
	return '&hellip;';
}
add_filter( 'excerpt_more', 'govoid_excerpt_more' );

/* ============================================================
   BODY CLASSES
   ============================================================ */
function govoid_body_classes( array $classes ): array {
	$classes[] = 'govoid-theme';

	if ( is_singular() ) {
		$classes[] = 'govoid-single';
	}

	return $classes;
}
add_filter( 'body_class', 'govoid_body_classes' );

/* ============================================================
   REMOVE EMOJI SCRIPTS (performance)
   ============================================================ */
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'admin_print_scripts', 'print_emoji_detection_script' );
remove_action( 'wp_print_styles', 'print_emoji_styles' );
remove_action( 'admin_print_styles', 'print_emoji_styles' );
remove_filter( 'the_content_feed', 'wp_staticize_emoji' );
remove_filter( 'comment_text_rss', 'wp_staticize_emoji' );
remove_filter( 'wp_mail', 'wp_staticize_emoji_for_email' );

/* ============================================================
   CLEAN UP WP HEAD
   ============================================================ */
remove_action( 'wp_head', 'wp_generator' );
remove_action( 'wp_head', 'wlwmanifest_link' );
remove_action( 'wp_head', 'rsd_link' );
remove_action( 'wp_head', 'wp_shortlink_wp_head' );

/* ============================================================
   ANTI-FOUC: Inline style to set bg color immediately
   ============================================================ */
function govoid_anti_fouc() {
	echo '<style>body{background-color:#0d0d0f;color:#e8e6e3;}@media(prefers-color-scheme:light){body:not([data-theme="dark"]){background-color:#fafaf7;color:#1a1a1c;}}body[data-theme="light"]{background-color:#fafaf7;color:#1a1a1c;}body[data-theme="dark"]{background-color:#0d0d0f;color:#e8e6e3;}</style>' . "\n";
	echo '<script>try{var t=localStorage.getItem("govoid-theme");if(t)document.documentElement.setAttribute("data-theme",t);}catch(e){}</script>' . "\n";
}
add_action( 'wp_head', 'govoid_anti_fouc', 1 );

/* ============================================================
   BLOCK EDITOR: DISABLE DEFAULT PATTERNS
   ============================================================ */
function govoid_remove_core_patterns() {
	remove_theme_support( 'core-block-patterns' );
}
add_action( 'after_setup_theme', 'govoid_remove_core_patterns', 20 );

/* ============================================================
   ARCHIVO SHORTCODES
   ============================================================ */
function govoid_archivo_autores() {
	$authors = get_users( array(
		'has_published_posts' => array( 'post' ),
		'orderby'             => 'post_count',
		'order'               => 'DESC',
	) );

	if ( empty( $authors ) ) {
		return '';
	}

	$html = '<div class="govoid-archivo-autores">';
	foreach ( $authors as $author ) {
		$count    = (int) count_user_posts( $author->ID, 'post', true );
		$url      = esc_url( get_author_posts_url( $author->ID ) );
		$name     = esc_html( $author->display_name );

		$html .= '<a href="' . $url . '" class="govoid-archivo-autor">';
		$html .= '<span class="govoid-archivo-autor-name">&gt; ' . $name . '</span>';
		$html .= '<span class="govoid-archivo-autor-count">' . $count . '</span>';
		$html .= '</a>';
	}
	$html .= '</div>';

	return $html;
}
add_shortcode( 'govoid_archivo_autores', 'govoid_archivo_autores' );

function govoid_archivo_categories() {
	$categories = get_categories( array(
		'orderby'    => 'count',
		'order'      => 'DESC',
		'hide_empty' => true,
	) );

	$html = '<div class="govoid-archivo-categories">';
	foreach ( $categories as $cat ) {
		$url   = esc_url( get_category_link( $cat->term_id ) );
		$name  = esc_html( $cat->name );
		$count = (int) $cat->count;
		$desc  = $cat->description ? esc_html( $cat->description ) : '';

		$html .= '<a href="' . $url . '" class="govoid-archivo-cat">';
		$html .= '<span class="govoid-archivo-cat-name">&gt; ' . $name . '</span>';
		$html .= '<span class="govoid-archivo-cat-count">' . $count . '</span>';
		if ( $desc ) {
			$html .= '<span class="govoid-archivo-cat-desc">' . $desc . '</span>';
		}
		$html .= '</a>';
	}
	$html .= '</div>';

	return $html;
}
add_shortcode( 'govoid_archivo_categories', 'govoid_archivo_categories' );

function govoid_archivo_timeline() {
	global $wpdb;
	$rows = $wpdb->get_results(
		"SELECT YEAR(post_date) AS y, MONTH(post_date) AS m, COUNT(*) AS c
		 FROM {$wpdb->posts}
		 WHERE post_status = 'publish' AND post_type = 'post'
		 GROUP BY y, m
		 ORDER BY y DESC, m ASC"
	);

	$years = array();
	foreach ( $rows as $r ) {
		$years[ (int) $r->y ][] = array(
			'month' => (int) $r->m,
			'count' => (int) $r->c,
		);
	}

	$month_names = array(
		1  => 'Enero',    2  => 'Febrero',   3  => 'Marzo',
		4  => 'Abril',    5  => 'Mayo',       6  => 'Junio',
		7  => 'Julio',    8  => 'Agosto',     9  => 'Septiembre',
		10 => 'Octubre',  11 => 'Noviembre',  12 => 'Diciembre',
	);

	$html = '<div class="govoid-archivo-timeline">';
	foreach ( $years as $year => $months ) {
		$year_total = 0;
		foreach ( $months as $m ) {
			$year_total += $m['count'];
		}
		$year_url = esc_url( get_year_link( $year ) );

		$html .= '<div class="govoid-archivo-year">';
		$html .= '<a href="' . $year_url . '" class="govoid-archivo-year-header">';
		$html .= '<span class="govoid-archivo-year-name">' . $year . '</span>';
		$html .= '<span class="govoid-archivo-year-count">' . $year_total . ' entradas</span>';
		$html .= '</a>';
		$html .= '<div class="govoid-archivo-months">';
		foreach ( $months as $m ) {
			$m_url  = esc_url( get_month_link( $year, $m['month'] ) );
			$m_name = $month_names[ $m['month'] ];
			$html .= '<a href="' . $m_url . '" class="govoid-archivo-month">';
			$html .= '<span class="govoid-archivo-month-name">' . esc_html( $m_name ) . '</span>';
			$html .= '<span class="govoid-archivo-month-count">' . $m['count'] . '</span>';
			$html .= '</a>';
		}
		$html .= '</div>';
		$html .= '</div>';
	}
	$html .= '</div>';

	return $html;
}
add_shortcode( 'govoid_archivo_timeline', 'govoid_archivo_timeline' );
