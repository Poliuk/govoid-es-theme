<?php
/**
 * Title: Cabecera de artículo
 * Slug: govoid/post-header
 * Description: Cabecera de artículo individual con prompt de categoría, título principal y metadatos.
 * Categories: govoid, posts
 * Keywords: cabecera, artículo, header, título, post
 * Block Types: core/post-title
 * Post Types: post
 */
?>
<!-- wp:group {"className":"govoid-article-header","layout":{"type":"constrained"}} -->
<div class="wp-block-group govoid-article-header">

	<!-- wp:group {"className":"govoid-meta-category","layout":{"type":"flex","flexWrap":"wrap","alignItems":"center"}} -->
	<div class="wp-block-group govoid-meta-category">
		<!-- wp:post-terms {"term":"category","className":"govoid-category-label","style":{"typography":{"fontFamily":"var:preset|font-family|mono","fontSize":"var:preset|font-size|xs"},"color":{"text":"var:preset|color|accent"}}} /-->
	</div>
	<!-- /wp:group -->

	<!-- wp:post-title {"level":1,"className":"govoid-article-title","style":{"typography":{"fontFamily":"var:preset|font-family|mono","fontWeight":"500","letterSpacing":"-0.03em","lineHeight":"1.15"}}} /-->

	<!-- wp:group {"className":"govoid-meta-details","layout":{"type":"flex","flexWrap":"wrap","alignItems":"center"}} -->
	<div class="wp-block-group govoid-meta-details">
		<!-- wp:post-author {"showAvatar":false,"isLink":true,"className":"govoid-author-inline","style":{"typography":{"fontFamily":"var:preset|font-family|mono","fontSize":"var:preset|font-size|xs"},"color":{"text":"var:preset|color|muted"}}} /-->
		<!-- wp:post-date {"format":"j \d\e F \d\e Y","className":"govoid-date","style":{"typography":{"fontFamily":"var:preset|font-family|mono","fontSize":"var:preset|font-size|xs"},"color":{"text":"var:preset|color|muted"}}} /-->
		<!-- wp:html -->
		<span class="govoid-reading-time govoid-reading-time-auto" style="font-family:var(--wp--preset--font-family--mono);font-size:var(--wp--preset--font-size--xs);color:var(--wp--preset--color--muted)">Tiempo de lectura: ~5 min</span>
		<!-- /wp:html -->
	</div>
	<!-- /wp:group -->

</div>
<!-- /wp:group -->
